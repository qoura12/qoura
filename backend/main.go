package main

import (
	"context"
	"crypto/hmac"
	"crypto/pbkdf2"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	_ "embed"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgconn"
	_ "github.com/jackc/pgx/v5/stdlib"
)

//go:embed seed.json
var seedJSON []byte

type place struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	City         string `json:"city"`
	Category     string `json:"category"`
	Type         string `json:"type"`
	Area         string `json:"area"`
	Distance     string `json:"distance"`
	Rating       string `json:"rating"`
	Reviews      int    `json:"reviews"`
	PriceEGP     int    `json:"priceEgp"`
	PriceUnit    string `json:"priceUnit"`
	PriceTier    string `json:"priceTier"`
	IsOpen       bool   `json:"isOpen"`
	Hours        string `json:"hours"`
	Caption      string `json:"caption"`
	Description  string `json:"description"`
	Color        string `json:"color"`
	Popular      bool   `json:"popular"`
	ReviewAuthor string `json:"reviewAuthor"`
	ReviewRating string `json:"reviewRating"`
	ReviewText   string `json:"reviewText"`
}

type user struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Email     string `json:"email"`
	Initials  string `json:"initials"`
	IsGuest   bool   `json:"isGuest"`
	CreatedAt string `json:"createdAt,omitempty"`
}

type booking struct {
	Reference string `json:"reference"`
	PlaceID   string `json:"placeId"`
	PlaceName string `json:"placeName"`
	Date      string `json:"date"`
	Time      string `json:"time"`
	People    int    `json:"people"`
	Status    string `json:"status"`
	Bucket    string `json:"bucket"`
}

type api struct {
	db        *sql.DB
	tokenKey  []byte
	places    map[string]place
	placeList []place
}

type contextKey string

const userIDKey contextKey = "userID"

func newAPI(db *sql.DB, tokenKey, seed []byte) (*api, error) {
	var placeList []place
	if err := json.Unmarshal(seed, &placeList); err != nil {
		return nil, fmt.Errorf("decode place seed: %w", err)
	}
	if len(tokenKey) < 32 {
		return nil, errors.New("token signing key must be at least 32 bytes")
	}

	a := &api{
		db:        db,
		tokenKey:  tokenKey,
		places:    make(map[string]place, len(placeList)),
		placeList: placeList,
	}
	for _, item := range placeList {
		a.places[item.ID] = item
	}
	if err := a.migrate(); err != nil {
		return nil, err
	}
	return a, nil
}

func (a *api) migrate() error {
	statements := []string{
		`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL DEFAULT '',
  password_salt TEXT NOT NULL DEFAULT '',
  is_guest BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TEXT NOT NULL
);`,
		`
CREATE TABLE IF NOT EXISTS bookings (
  reference TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  place_id TEXT NOT NULL,
  place_name TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  contact_name TEXT NOT NULL DEFAULT '',
  contact_phone TEXT NOT NULL DEFAULT '',
  people INTEGER NOT NULL CHECK(people BETWEEN 1 AND 20),
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);`,
		`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS contact_name TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS contact_phone TEXT NOT NULL DEFAULT ''`,
		`
CREATE TABLE IF NOT EXISTS favorites (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  place_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, place_id)
);`,
	}
	for _, statement := range statements {
		if _, err := a.db.Exec(statement); err != nil {
			return fmt.Errorf("create database schema: %w", err)
		}
	}
	return nil
}

func (a *api) routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		if err := a.db.PingContext(r.Context()); err != nil {
			writeError(w, http.StatusServiceUnavailable, "Database is unavailable.")
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("GET /api/places", a.getPlaces)
	mux.HandleFunc("POST /api/auth/register", a.register)
	mux.HandleFunc("POST /api/auth/login", a.login)
	mux.HandleFunc("POST /api/auth/guest", a.createGuest)
	mux.HandleFunc("GET /api/me", a.requireAuth(a.getMe))
	mux.HandleFunc("PATCH /api/me", a.requireAuth(a.updateMe))
	mux.HandleFunc("GET /api/bookings", a.requireAuth(a.getBookings))
	mux.HandleFunc("POST /api/bookings", a.requireAuth(a.createBooking))
	mux.HandleFunc("PATCH /api/bookings/{reference}/cancel", a.requireAuth(a.cancelBooking))
	mux.HandleFunc("GET /api/favorites", a.requireAuth(a.getFavorites))
	mux.HandleFunc("PUT /api/favorites/{placeID}", a.requireAuth(a.addFavorite))
	mux.HandleFunc("DELETE /api/favorites/{placeID}", a.requireAuth(a.removeFavorite))
	return cors(mux)
}

func (a *api) getPlaces(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, a.placeList)
}

type registerRequest struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type loginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (a *api) register(w http.ResponseWriter, r *http.Request) {
	var input registerRequest
	if !decodeJSON(w, r, &input) {
		return
	}
	input.Name = strings.TrimSpace(input.Name)
	input.Email = normalizeEmail(input.Email)
	if input.Name == "" || !validEmail(input.Email) || len(input.Password) < 8 {
		writeError(w, http.StatusBadRequest, "Enter your name, a valid email address, and a password with at least 8 characters.")
		return
	}

	id, err := randomHex(16)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not create account.")
		return
	}
	salt, err := randomHex(16)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not create account.")
		return
	}
	passwordHash := hashPassword(input.Password, salt)
	now := time.Now().UTC().Format(time.RFC3339)
	_, err = a.db.Exec(
		`INSERT INTO users (id, name, email, password_hash, password_salt, is_guest, created_at)
		 VALUES ($1, $2, $3, $4, $5, FALSE, $6)`,
		id, input.Name, input.Email, passwordHash, salt, now,
	)
	if err != nil {
		if isUniqueViolation(err) {
			writeError(w, http.StatusConflict, "An account with this email already exists.")
			return
		}
		log.Printf("register account: %v", err)
		writeError(w, http.StatusInternalServerError, "Could not create account.")
		return
	}
	a.writeAuthResponse(w, id)
}

func (a *api) login(w http.ResponseWriter, r *http.Request) {
	var input loginRequest
	if !decodeJSON(w, r, &input) {
		return
	}
	var id, passwordHash, salt string
	err := a.db.QueryRow(
		`SELECT id, password_hash, password_salt FROM users WHERE email = $1 AND is_guest = FALSE`,
		normalizeEmail(input.Email),
	).Scan(&id, &passwordHash, &salt)
	if errors.Is(err, sql.ErrNoRows) ||
		(err == nil && !hmac.Equal([]byte(passwordHash), []byte(hashPassword(input.Password, salt)))) {
		writeError(w, http.StatusUnauthorized, "Email or password is incorrect.")
		return
	}
	if err != nil {
		log.Printf("load account for login: %v", err)
		writeError(w, http.StatusInternalServerError, "Could not sign in.")
		return
	}
	a.writeAuthResponse(w, id)
}

func (a *api) createGuest(w http.ResponseWriter, _ *http.Request) {
	id, err := randomHex(16)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not start guest session.")
		return
	}
	now := time.Now().UTC().Format(time.RFC3339)
	email := "guest-" + id + "@guest.qoura.invalid"
	_, err = a.db.Exec(
		`INSERT INTO users (id, name, email, is_guest, created_at) VALUES ($1, $2, $3, TRUE, $4)`,
		id, "Guest Explorer", email, now,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not start guest session.")
		return
	}
	a.writeAuthResponse(w, id)
}

func (a *api) writeAuthResponse(w http.ResponseWriter, id string) {
	account, err := a.getUser(id)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load account.")
		return
	}
	token, err := a.issueToken(id)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not create session.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"token": token, "user": account})
}

func (a *api) getMe(w http.ResponseWriter, r *http.Request) {
	account, err := a.getUser(currentUserID(r))
	if err != nil {
		writeError(w, http.StatusNotFound, "Account not found.")
		return
	}
	writeJSON(w, http.StatusOK, account)
}

func (a *api) updateMe(w http.ResponseWriter, r *http.Request) {
	var input struct {
		Name  string `json:"name"`
		Email string `json:"email"`
	}
	if !decodeJSON(w, r, &input) {
		return
	}
	input.Name = strings.TrimSpace(input.Name)
	input.Email = normalizeEmail(input.Email)
	if input.Name == "" || !validEmail(input.Email) {
		writeError(w, http.StatusBadRequest, "Enter your name and a valid email address.")
		return
	}
	result, err := a.db.Exec(
		`UPDATE users SET name = $1, email = $2 WHERE id = $3`,
		input.Name, input.Email, currentUserID(r),
	)
	if err != nil {
		if isUniqueViolation(err) {
			writeError(w, http.StatusConflict, "That email address is already in use.")
			return
		}
		log.Printf("update account: %v", err)
		writeError(w, http.StatusInternalServerError, "Could not update account.")
		return
	}
	updated, err := result.RowsAffected()
	if err != nil || updated == 0 {
		writeError(w, http.StatusNotFound, "Account not found.")
		return
	}
	account, err := a.getUser(currentUserID(r))
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load account.")
		return
	}
	writeJSON(w, http.StatusOK, account)
}

func (a *api) getBookings(w http.ResponseWriter, r *http.Request) {
	rows, err := a.db.Query(
		`SELECT reference, place_id, place_name, date, time, people, status
		 FROM bookings WHERE user_id = $1 ORDER BY created_at DESC`,
		currentUserID(r),
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load bookings.")
		return
	}
	defer rows.Close()
	items := make([]booking, 0)
	for rows.Next() {
		var item booking
		if err := rows.Scan(
			&item.Reference, &item.PlaceID, &item.PlaceName,
			&item.Date, &item.Time, &item.People, &item.Status,
		); err != nil {
			writeError(w, http.StatusInternalServerError, "Could not load bookings.")
			return
		}
		item.Bucket = bookingBucket(item.Date, item.Status)
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load bookings.")
		return
	}
	writeJSON(w, http.StatusOK, items)
}

func (a *api) createBooking(w http.ResponseWriter, r *http.Request) {
	var input struct {
		PlaceID string `json:"placeId"`
		Date    string `json:"date"`
		Time    string `json:"time"`
		Name    string `json:"name"`
		Phone   string `json:"phone"`
		People  int    `json:"people"`
	}
	if !decodeJSON(w, r, &input) {
		return
	}
	placeItem, exists := a.places[input.PlaceID]
	if !exists || strings.TrimSpace(input.Date) == "" || strings.TrimSpace(input.Time) == "" ||
		strings.TrimSpace(input.Name) == "" || len(digitsOnly(input.Phone)) < 7 ||
		input.People < 1 || input.People > 20 {
		writeError(w, http.StatusBadRequest, "Choose a valid place, date, time, and group size.")
		return
	}
	random, err := randomHex(3)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not create booking.")
		return
	}
	now := time.Now().UTC()
	item := booking{
		Reference: fmt.Sprintf("QR-%05d", now.UnixNano()%100000) + strings.ToUpper(random[:2]),
		PlaceID:   placeItem.ID,
		PlaceName: placeItem.Name,
		Date:      strings.TrimSpace(input.Date),
		Time:      strings.TrimSpace(input.Time),
		People:    input.People,
		Status:    "Pending",
	}
	_, err = a.db.Exec(
		`INSERT INTO bookings
		 (reference, user_id, place_id, place_name, date, time, contact_name, contact_phone, people, status, created_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
		item.Reference, currentUserID(r), item.PlaceID, item.PlaceName,
		item.Date, item.Time, strings.TrimSpace(input.Name), strings.TrimSpace(input.Phone),
		item.People, item.Status, now.Format(time.RFC3339Nano),
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save booking.")
		return
	}
	item.Bucket = bookingBucket(item.Date, item.Status)
	writeJSON(w, http.StatusCreated, item)
}

func (a *api) cancelBooking(w http.ResponseWriter, r *http.Request) {
	result, err := a.db.Exec(
		`UPDATE bookings SET status = 'Cancelled' WHERE reference = $1 AND user_id = $2`,
		r.PathValue("reference"), currentUserID(r),
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not cancel booking.")
		return
	}
	updated, err := result.RowsAffected()
	if err != nil || updated == 0 {
		writeError(w, http.StatusNotFound, "Booking not found.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "Cancelled"})
}

func (a *api) getFavorites(w http.ResponseWriter, r *http.Request) {
	rows, err := a.db.Query(`SELECT place_id FROM favorites WHERE user_id = $1 ORDER BY created_at`, currentUserID(r))
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load favorites.")
		return
	}
	defer rows.Close()
	ids := make([]string, 0)
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			writeError(w, http.StatusInternalServerError, "Could not load favorites.")
			return
		}
		ids = append(ids, id)
	}
	if err := rows.Err(); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load favorites.")
		return
	}
	writeJSON(w, http.StatusOK, ids)
}

func (a *api) addFavorite(w http.ResponseWriter, r *http.Request) {
	placeID := r.PathValue("placeID")
	if _, exists := a.places[placeID]; !exists {
		writeError(w, http.StatusNotFound, "Place not found.")
		return
	}
	_, err := a.db.Exec(
		`INSERT INTO favorites (user_id, place_id, created_at) VALUES ($1, $2, $3)
		 ON CONFLICT (user_id, place_id) DO NOTHING`,
		currentUserID(r), placeID, time.Now().UTC().Format(time.RFC3339Nano),
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save favorite.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"saved": true})
}

func (a *api) removeFavorite(w http.ResponseWriter, r *http.Request) {
	_, err := a.db.Exec(
		`DELETE FROM favorites WHERE user_id = $1 AND place_id = $2`,
		currentUserID(r), r.PathValue("placeID"),
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not remove favorite.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"saved": false})
}

func (a *api) getUser(id string) (user, error) {
	var account user
	var guest bool
	err := a.db.QueryRow(
		`SELECT id, name, email, is_guest, created_at FROM users WHERE id = $1`,
		id,
	).Scan(&account.ID, &account.Name, &account.Email, &guest, &account.CreatedAt)
	if err != nil {
		return user{}, err
	}
	account.IsGuest = guest
	account.Initials = initials(account.Name)
	return account, nil
}

func (a *api) requireAuth(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		header := strings.TrimSpace(r.Header.Get("Authorization"))
		if !strings.HasPrefix(header, "Bearer ") {
			writeError(w, http.StatusUnauthorized, "Sign in to continue.")
			return
		}
		id, err := a.verifyToken(strings.TrimSpace(strings.TrimPrefix(header, "Bearer ")))
		if err != nil {
			writeError(w, http.StatusUnauthorized, "Session expired. Please sign in again.")
			return
		}
		if _, err := a.getUser(id); err != nil {
			writeError(w, http.StatusUnauthorized, "Account not found.")
			return
		}
		next(w, r.WithContext(context.WithValue(r.Context(), userIDKey, id)))
	}
}

func currentUserID(r *http.Request) string {
	id, _ := r.Context().Value(userIDKey).(string)
	return id
}

type tokenClaims struct {
	UserID string `json:"sub"`
	Expiry int64  `json:"exp"`
}

func (a *api) issueToken(id string) (string, error) {
	payload, err := json.Marshal(tokenClaims{UserID: id, Expiry: time.Now().Add(30 * 24 * time.Hour).Unix()})
	if err != nil {
		return "", err
	}
	message := base64.RawURLEncoding.EncodeToString(payload)
	mac := hmac.New(sha256.New, a.tokenKey)
	_, _ = mac.Write([]byte(message))
	signature := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
	return message + "." + signature, nil
}

func (a *api) verifyToken(token string) (string, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 2 {
		return "", errors.New("invalid session token")
	}
	mac := hmac.New(sha256.New, a.tokenKey)
	_, _ = mac.Write([]byte(parts[0]))
	expected, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil || !hmac.Equal(mac.Sum(nil), expected) {
		return "", errors.New("invalid session signature")
	}
	payload, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return "", errors.New("invalid session payload")
	}
	var claims tokenClaims
	if err := json.Unmarshal(payload, &claims); err != nil || claims.UserID == "" || time.Now().Unix() >= claims.Expiry {
		return "", errors.New("expired session")
	}
	return claims.UserID, nil
}

func randomHex(bytesCount int) (string, error) {
	random := make([]byte, bytesCount)
	if _, err := rand.Read(random); err != nil {
		return "", err
	}
	return hex.EncodeToString(random), nil
}

func hashPassword(password, salt string) string {
	const iterations = 210_000
	saltBytes, _ := hex.DecodeString(salt)
	hash, _ := pbkdf2.Key(sha256.New, password, saltBytes, iterations, sha256.Size)
	return base64.RawStdEncoding.EncodeToString(hash)
}

var emailPattern = regexp.MustCompile(`^[^@\s]+@[^@\s]+\.[^@\s]+$`)

func normalizeEmail(email string) string {
	return strings.ToLower(strings.TrimSpace(email))
}

func isUniqueViolation(err error) bool {
	var postgresError *pgconn.PgError
	return errors.As(err, &postgresError) && postgresError.Code == "23505"
}

func validEmail(email string) bool {
	return len(email) <= 254 && emailPattern.MatchString(email)
}

func initials(name string) string {
	parts := strings.Fields(name)
	if len(parts) == 0 {
		return "Q"
	}
	var result strings.Builder
	for i := 0; i < len(parts) && i < 2; i++ {
		runes := []rune(parts[i])
		if len(runes) > 0 {
			result.WriteRune(runes[0])
		}
	}
	return strings.ToUpper(result.String())
}

func bookingBucket(date, status string) string {
	if status == "Cancelled" {
		return "past"
	}
	if parsed, err := time.Parse("Mon, 2 Jan 2006", date); err == nil {
		if parsed.Before(time.Now()) {
			return "past"
		}
		return "upcoming"
	}
	return "upcoming"
}

func digitsOnly(value string) string {
	var digits strings.Builder
	for _, char := range value {
		if char >= '0' && char <= '9' {
			digits.WriteRune(char)
		}
	}
	return digits.String()
}

func decodeJSON(w http.ResponseWriter, r *http.Request, target any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body.")
		return false
	}
	if err := decoder.Decode(&struct{}{}); err != io.EOF {
		writeError(w, http.StatusBadRequest, "Request body must contain a single JSON object.")
		return false
	}
	return true
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(value); err != nil {
		log.Printf("encode JSON response: %v", err)
	}
}

func cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func loadOrCreateSecret(dataDir string) ([]byte, error) {
	path := filepath.Join(dataDir, ".token-secret")
	secret, err := os.ReadFile(path)
	if err == nil {
		if len(secret) < 32 {
			return nil, errors.New("token secret file must contain at least 32 bytes")
		}
		return secret, nil
	}
	if !errors.Is(err, os.ErrNotExist) {
		return nil, err
	}
	secret = make([]byte, 32)
	if _, err := rand.Read(secret); err != nil {
		return nil, err
	}
	if err := os.MkdirAll(dataDir, 0700); err != nil {
		return nil, err
	}
	if err := os.WriteFile(path, secret, 0600); err != nil {
		return nil, err
	}
	return secret, nil
}

func main() {
	dataDir := os.Getenv("QOURA_DATA_DIR")
	if dataDir == "" {
		dataDir = "data"
	}
	if err := os.MkdirAll(dataDir, 0700); err != nil {
		log.Fatal(err)
	}
	secret := []byte(os.Getenv("QOURA_TOKEN_SECRET"))
	if len(secret) < 32 {
		if os.Getenv("QOURA_TOKEN_SECRET") != "" {
			log.Fatal("QOURA_TOKEN_SECRET must be at least 32 bytes")
		}
		var err error
		secret, err = loadOrCreateSecret(dataDir)
		if err != nil {
			log.Fatal(err)
		}
	}
	databaseURL := strings.TrimSpace(os.Getenv("DATABASE_URL"))
	if databaseURL == "" {
		log.Fatal("DATABASE_URL is required; set it to the Neon PostgreSQL connection string")
	}
	db, err := sql.Open("pgx", databaseURL)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()
	db.SetMaxOpenConns(1)
	if err := db.Ping(); err != nil {
		log.Fatal(err)
	}
	application, err := newAPI(db, secret, seedJSON)
	if err != nil {
		log.Fatal(err)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	if _, err := strconv.Atoi(port); err != nil {
		log.Fatalf("invalid PORT %q: %v", port, err)
	}
	address := "0.0.0.0:" + port
	log.Printf("Qoura API listening on %s", address)
	if err := http.ListenAndServe(address, application.routes()); err != nil {
		log.Fatal(err)
	}
}

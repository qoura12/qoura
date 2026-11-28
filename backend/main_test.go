package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestTokenRoundTripAndTamperDetection(t *testing.T) {
	application := &api{tokenKey: []byte(strings.Repeat("x", 32))}
	token, err := application.issueToken("user-123")
	if err != nil {
		t.Fatal(err)
	}

	id, err := application.verifyToken(token)
	if err != nil {
		t.Fatalf("verify valid token: %v", err)
	}
	if id != "user-123" {
		t.Fatalf("verifyToken() = %q, want user-123", id)
	}

	if _, err := application.verifyToken(token + "tampered"); err == nil {
		t.Fatal("verifyToken() accepted a tampered token")
	}
}

func TestPlacesEndpointAndCORSPreflight(t *testing.T) {
	var placeList []place
	if err := json.Unmarshal(seedJSON, &placeList); err != nil {
		t.Fatal(err)
	}
	handler := (&api{placeList: placeList}).routes()

	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/api/places", nil))
	if response.Code != http.StatusOK {
		t.Fatalf("GET /api/places status = %d, want %d", response.Code, http.StatusOK)
	}
	var result []place
	if err := json.Unmarshal(response.Body.Bytes(), &result); err != nil {
		t.Fatalf("decode place response: %v", err)
	}
	if len(result) != len(placeList) {
		t.Fatalf("GET /api/places returned %d places, want %d", len(result), len(placeList))
	}

	preflight := httptest.NewRecorder()
	handler.ServeHTTP(preflight, httptest.NewRequest(http.MethodOptions, "/api/places", nil))
	if preflight.Code != http.StatusNoContent {
		t.Fatalf("OPTIONS status = %d, want %d", preflight.Code, http.StatusNoContent)
	}
	if preflight.Header().Get("Access-Control-Allow-Origin") != "*" {
		t.Fatal("CORS preflight did not include Access-Control-Allow-Origin")
	}
}

func TestBookingBucketAndDigitsOnly(t *testing.T) {
	future := time.Now().AddDate(1, 0, 0).Format("Mon, 2 Jan 2006")
	past := time.Now().AddDate(-5, 0, 0).Format("Mon, 2 Jan 2006")
	if got := bookingBucket(future, "Pending"); got != "upcoming" {
		t.Fatalf("bookingBucket(future) = %q, want upcoming", got)
	}
	if got := bookingBucket(past, "Pending"); got != "past" {
		t.Fatalf("bookingBucket(past) = %q, want past", got)
	}
	if got := bookingBucket(future, "Cancelled"); got != "past" {
		t.Fatalf("bookingBucket(cancelled) = %q, want past", got)
	}
	if got := digitsOnly("+20 (100) 123-4567"); got != "201001234567" {
		t.Fatalf("digitsOnly() = %q, want 201001234567", got)
	}
}

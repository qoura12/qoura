import type { Language } from '@/src/store/BookingContext';
import type { PlaceId } from '@/src/data/places';

type PlaceCopy = { caption: string; description: string };

export const placeTranslations: Record<Language, Record<PlaceId, PlaceCopy>> = {
  English: {
    'blue-lagoon': {
      caption: 'Terrace at sunset',
      description:
        'Family-run seafood restaurant on the Hurghada waterfront. Grilled catch of the day, fresh salads and a shaded terrace over the Red Sea.',
    },
    'al-sakia': {
      caption: 'Traditional tagines',
      description:
        'Authentic Egyptian home-style dining in Sakkala. Slow-cooked clay pot tagines, fresh baladi bread and mint tea.',
    },
    'mamma-mia': {
      caption: 'Seafront dining',
      description:
        'Wood-fired pizzas, handmade pasta and grilled seafood overlooking the Hadaba promenade.',
    },
    'red-sea-snorkel': {
      caption: 'Giftun Island reefs',
      description:
        'Explore colorful coral reefs and clear Red Sea waters with a local guide. Equipment and refreshments are included.',
    },
    'desert-quad': {
      caption: 'Sunset dune ride',
      description:
        'Guided quad bike tour through Eastern Desert valleys with a Bedouin tea stop at sunset.',
    },
    'red-sea-hotel': {
      caption: 'Private sandy beach',
      description:
        'A relaxed beachfront stay with sea views, a swimming pool and easy access to Hurghada marina.',
    },
    'naama-seafood': {
      caption: 'Bayfront tables',
      description:
        'Fresh Red Sea calamari, grilled sea bass and mezze platters overlooking Naama Bay.',
    },
    'ras-mohammed': {
      caption: 'Protected coral park',
      description:
        'Full-day boat trip to Ras Mohammed National Park with two guided snorkel or dive stops and lunch onboard.',
    },
    'savoy-sharm': {
      caption: 'Lagoon pool & reef',
      description:
        'Resort stay in Sharks Bay featuring direct house-reef access, heated pools and evening dining.',
    },
  },
  العربية: {
    'blue-lagoon': {
      caption: 'جلسة على الشرفة وقت الغروب',
      description:
        'مطعم مأكولات بحرية تديره عائلة على واجهة الغردقة البحرية. استمتع بصيد اليوم المشوي والسلطات الطازجة وشرفة مظللة تطل على البحر الأحمر.',
    },
    'al-sakia': {
      caption: 'طواجن تقليدية',
      description:
        'تجربة طعام مصرية منزلية أصيلة في السقالة، مع طواجن فخارية مطهوة ببطء وخبز بلدي طازج وشاي بالنعناع.',
    },
    'mamma-mia': {
      caption: 'طعام بإطلالة على البحر',
      description:
        'بيتزا مخبوزة على الحطب ومعكرونة طازجة ومأكولات بحرية مشوية بإطلالة على ممشى الهضبة.',
    },
    'red-sea-snorkel': {
      caption: 'شعاب جزيرة الجفتون',
      description:
        'اكتشف الشعاب المرجانية الملونة ومياه البحر الأحمر الصافية برفقة مرشد محلي. تشمل الرحلة المعدات والمرطبات.',
    },
    'desert-quad': {
      caption: 'جولة على الكثبان وقت الغروب',
      description:
        'جولة دراجات رباعية بصحبة مرشد عبر أودية الصحراء الشرقية، مع استراحة لشرب الشاي البدوي عند الغروب.',
    },
    'red-sea-hotel': {
      caption: 'شاطئ رملي خاص',
      description:
        'إقامة هادئة على الشاطئ مع إطلالات بحرية ومسبح وسهولة الوصول إلى مارينا الغردقة.',
    },
    'naama-seafood': {
      caption: 'جلسات مطلة على الخليج',
      description:
        'كاليماري طازج من البحر الأحمر وسمك قاروص مشوي وأطباق مقبلات بإطلالة على خليج نعمة.',
    },
    'ras-mohammed': {
      caption: 'محمية للشعاب المرجانية',
      description:
        'رحلة بحرية ليوم كامل إلى محمية رأس محمد الوطنية، تشمل محطتين بإرشاد للغطس أو الغوص ووجبة غداء على متن القارب.',
    },
    'savoy-sharm': {
      caption: 'مسبح بحيرة وشعاب مرجانية',
      description:
        'إقامة في خليج القرش مع وصول مباشر إلى الشعاب المرجانية الخاصة ومسابح مدفأة وخيارات لتناول العشاء.',
    },
  },
  Deutsch: {
    'blue-lagoon': {
      caption: 'Terrasse bei Sonnenuntergang',
      description:
        'Familiengeführtes Fischrestaurant an der Küste von Hurghada. Gegrillter Fang des Tages, frische Salate und eine schattige Terrasse mit Blick auf das Rote Meer.',
    },
    'al-sakia': {
      caption: 'Traditionelle Tajines',
      description:
        'Authentische ägyptische Hausmannskost in Sakkala mit langsam gegarten Tajines aus dem Tontopf, frischem Baladi-Brot und Minztee.',
    },
    'mamma-mia': {
      caption: 'Essen direkt am Meer',
      description:
        'Holzofenpizza, hausgemachte Pasta und gegrillte Meeresfrüchte mit Blick auf die Promenade von Hadaba.',
    },
    'red-sea-snorkel': {
      caption: 'Riffe der Giftun-Insel',
      description:
        'Entdecke mit einem lokalen Guide bunte Korallenriffe und das klare Wasser des Roten Meeres. Ausrüstung und Erfrischungen sind inklusive.',
    },
    'desert-quad': {
      caption: 'Dünenfahrt bei Sonnenuntergang',
      description:
        'Geführte Quad-Tour durch die Täler der östlichen Wüste mit einer Beduinen-Teepause bei Sonnenuntergang.',
    },
    'red-sea-hotel': {
      caption: 'Privater Sandstrand',
      description:
        'Entspannter Aufenthalt am Strand mit Meerblick, Swimmingpool und guter Anbindung an den Yachthafen von Hurghada.',
    },
    'naama-seafood': {
      caption: 'Tische an der Bucht',
      description:
        'Frischer Tintenfisch aus dem Roten Meer, gegrillter Wolfsbarsch und Mezze-Platten mit Blick auf die Naama Bay.',
    },
    'ras-mohammed': {
      caption: 'Geschützter Korallenpark',
      description:
        'Ganztägige Bootsfahrt zum Ras-Mohammed-Nationalpark mit zwei geführten Schnorchel- oder Tauchstopps und Mittagessen an Bord.',
    },
    'savoy-sharm': {
      caption: 'Lagunenpool und Riff',
      description:
        'Resort-Aufenthalt in der Sharks Bay mit direktem Zugang zum Hausriff, beheizten Pools und Abendessen.',
    },
  },
  Русский: {
    'blue-lagoon': {
      caption: 'Терраса на закате',
      description:
        'Семейный рыбный ресторан на набережной Хургады. Рыба дня на гриле, свежие салаты и тенистая терраса с видом на Красное море.',
    },
    'al-sakia': {
      caption: 'Традиционные тажины',
      description:
        'Домашняя египетская кухня в районе Саккала: томлёные тажины в глиняных горшочках, свежий хлеб балади и мятный чай.',
    },
    'mamma-mia': {
      caption: 'Ужин у моря',
      description:
        'Пицца из дровяной печи, домашняя паста и морепродукты на гриле с видом на набережную Хадаба.',
    },
    'red-sea-snorkel': {
      caption: 'Рифы острова Гифтун',
      description:
        'Исследуйте красочные коралловые рифы и прозрачные воды Красного моря с местным гидом. Снаряжение и напитки включены.',
    },
    'desert-quad': {
      caption: 'Поездка по дюнам на закате',
      description:
        'Экскурсия на квадроциклах с гидом по долинам Восточной пустыни и остановкой на бедуинский чай на закате.',
    },
    'red-sea-hotel': {
      caption: 'Частный песчаный пляж',
      description:
        'Спокойный отдых на берегу с видом на море, бассейном и удобным доступом к марине Хургады.',
    },
    'naama-seafood': {
      caption: 'Столики у залива',
      description:
        'Свежие кальмары из Красного моря, морской окунь на гриле и мезе с видом на залив Наама-Бей.',
    },
    'ras-mohammed': {
      caption: 'Охраняемый коралловый парк',
      description:
        'Целодневная морская прогулка в национальный парк Рас-Мохаммед с двумя остановками для снорклинга или дайвинга и обедом на борту.',
    },
    'savoy-sharm': {
      caption: 'Лагунный бассейн и риф',
      description:
        'Отдых на курорте в бухте Шаркс-Бей с прямым доступом к домашнему рифу, подогреваемыми бассейнами и ужинами.',
    },
  },
};

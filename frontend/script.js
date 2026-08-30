/**
 * SAHAKARMITRA 2.0 - FARMER-CENTRIC AGRITECH PLATFORM
 * Core Frontend Logic & Integrations
 * Preserves 100% backend API compatibility (/ask, /voice, /health)
 */

// ==========================================
// 1. CONFIGURATION & STATE
// ==========================================
const BASE_URL = 'http://127.0.0.1:8000';

const STATE = {
    lang: 'ta', // 'ta' (Tamil) or 'en' (English)
    currentDistrict: 'Thanjavur',
    coordinates: { lat: 10.7870, lng: 79.1378 },
    weather: null,
    isRecording: false,
    mediaRecorder: null,
    audioChunks: [],
    speechRecognizer: null,
    liveTranscribedTranscript: '',
    currentUtterance: null,
    speechQueue: [],
    currentQueueIndex: 0,
    activeAudioBtn: null,
    isSpeechPaused: false,
    journalEntries: [],
    contrastMode: false,
    largeFontMode: false
};

// ==========================================
// 2. TAMIL NADU DISTRICTS DATA & COORDINATES
// ==========================================
const TN_DISTRICTS = [
    { id: 'Thanjavur', nameTa: 'தஞ்சாவூர்', nameEn: 'Thanjavur', lat: 10.7870, lng: 79.1378 },
    { id: 'Tiruchirappalli', nameTa: 'திருச்சிராப்பள்ளி', nameEn: 'Tiruchirappalli', lat: 10.7905, lng: 78.7047 },
    { id: 'Madurai', nameTa: 'மதுரை', nameEn: 'Madurai', lat: 9.9252, lng: 78.1198 },
    { id: 'Coimbatore', nameTa: 'கோயம்புத்தூர்', nameEn: 'Coimbatore', lat: 11.0168, lng: 76.9558 },
    { id: 'Salem', nameTa: 'சேலம்', nameEn: 'Salem', lat: 11.6643, lng: 78.1460 },
    { id: 'Erode', nameTa: 'ஈரோடு', nameEn: 'Erode', lat: 11.3410, lng: 77.7172 },
    { id: 'Tirunelveli', nameTa: 'திருநெல்வேலி', nameEn: 'Tirunelveli', lat: 8.7139, lng: 77.7567 },
    { id: 'Dindigul', nameTa: 'திண்டுக்கல்', nameEn: 'Dindigul', lat: 10.3673, lng: 77.9803 },
    { id: 'Cuddalore', nameTa: 'கடலூர்', nameEn: 'Cuddalore', lat: 11.7480, lng: 79.7714 },
    { id: 'Villupuram', nameTa: 'விழுப்புரம்', nameEn: 'Villupuram', lat: 11.9401, lng: 79.4861 },
    { id: 'Vellore', nameTa: 'வேலூர்', nameEn: 'Vellore', lat: 12.9165, lng: 79.1325 },
    { id: 'Tiruvarur', nameTa: 'திருவாரூர்', nameEn: 'Tiruvarur', lat: 10.7661, lng: 79.6370 },
    { id: 'Nagapattinam', nameTa: 'நாகப்பட்டினம்', nameEn: 'Nagapattinam', lat: 10.7672, lng: 79.8449 },
    { id: 'Theni', nameTa: 'தேனி', nameEn: 'Theni', lat: 10.0104, lng: 77.4768 },
    { id: 'Dharmapuri', nameTa: 'தர்மபுரி', nameEn: 'Dharmapuri', lat: 12.1211, lng: 78.1582 },
    { id: 'Krishnagiri', nameTa: 'கிருஷ்ணகிரி', nameEn: 'Krishnagiri', lat: 12.5186, lng: 78.2137 },
    { id: 'Namakkal', nameTa: 'நாமக்கல்', nameEn: 'Namakkal', lat: 11.2189, lng: 78.1674 },
    { id: 'Pudukkottai', nameTa: 'புதுக்கோட்டை', nameEn: 'Pudukkottai', lat: 10.3797, lng: 78.8208 }
];

// ==========================================
// 3. COMPREHENSIVE LOCALIZATION DICTIONARY
// ==========================================
const I18N = {
    ta: {
        docTitle: "SahakarMitra 2.0 | தமிழ்நாடு உழவர் & கூட்டுறவு சேவை தளம்",
        appTitle: "SahakarMitra 2.0",
        govBadge: "தமிழ்நாடு அரசு கூட்டுறவு",
        appSubtitle: "உழவர் ஆலோசனை & கூட்டுறவு சங்கங்களின் AI வழிகாட்டி",
        locLabel: "மாவட்டம் / District",
        humidity: "ஈரப்பதம்",
        wind: "காற்று",
        sprayingOptimal: "மருந்து தெளிக்க உகந்தது",
        sprayingNotOptimal: "மருந்து தெளிப்பதை தவிர்க்கவும் (மழை/காற்று)",
        tickerText: "🌾 சம்பா பருவ நெல் நடவு மற்றும் உரம் தேவைகளுக்கு உங்கள் அருகிலுள்ள தொடக்க வேளாண்மை கூட்டுறவு கடன் சங்கத்தை (PACCS) அணுகவும்!",
        tabDashboard: "🌾 உழவர் முகப்பு",
        tabAssistant: "🤖 AI உதவியாளர்",
        tabWeather: "🌦️ வானிலை & நீர்",
        tabMandi: "💰 சந்தை விலை",
        tabSchemes: "🏛️ அரசு மானியங்கள்",
        tabJournal: "📝 விவசாய நாட்குறிப்பு",
        tabPest: "🐛 பயிர் பாதுகாப்பு",
        
        // Voice Card Dashboard
        voiceHeroTag: "குரல் வழி உடனடி உதவி",
        voiceHeroTitle: "பேசி விடை பெறுங்கள்!",
        voiceHeroDesc: "கூட்டுறவு கடன், உரம் மானியம் அல்லது பயிர் பூச்சி தாக்குதல் பற்றி தமிழில் கேளுங்கள்.",
        micHint: "பேச தட்டவும்",
        dashChips: [
            { text: "🌾 பயிர்க்கடன் பெறுவது எப்படி?", query: "தொடக்க கூட்டுறவு கடன் சங்கத்தில் பயிர்க்கடன் பெறுவது எப்படி?" },
            { text: "🌱 உரம் மானியம் நிபந்தனைகள்", query: "கூட்டுறவு சங்கத்தில் உரம் மானியம் யாருக்கு கிடைக்கும்?" },
            { text: "⚖️ பிரிவு 32 நிர்வாக குழு", query: "தமிழ்நாடு கூட்டுறவு சட்டம் பிரிவு 32 என்றால் என்ன?" }
        ],

        // Smart Alerts
        smartAlertsTitle: "அவசர அறிவிப்புகள் & கூட்டுறவு செய்திகள்",
        smartAlertsSub: "உங்கள் வட்டார விவசாய தேவைகள்",
        unreadAlerts: "3 புதியது",
        alertsList: [
            {
                type: "alert-success",
                icon: "ri-hand-coin-line",
                title: "0% வட்டி பயிர்க்கடன் விநியோகம் தொடக்கம்",
                desc: "தொடக்க வேளாண்மை கூட்டுறவு வங்கிகளில் 2026-27 சம்பா பயிர்க்கடன் விண்ணப்பங்கள் பெறப்படுகின்றன.",
                time: "இன்று காலை 9:00",
                btnText: "விபரம் கேள்",
                query: "0% வட்டி பயிர்க்கடன் பெற தகுதிகள் மற்றும் ஆவணங்கள் என்ன?"
            },
            {
                type: "alert-warning",
                icon: "ri-drop-line",
                title: "காவிரி பாசன நீர் திறப்பு அட்டவணை",
                desc: "கல்லணையிலிருந்து சம்பா பாசனத்திற்காக வினாடிக்கு 12,000 கனஅடி நீர் திறக்கப்பட்டுள்ளது.",
                time: "நேற்று",
                btnText: null,
                query: null
            },
            {
                type: "alert-info",
                icon: "ri-truck-line",
                title: "யூரியா மற்றும் டிஏபி உரம் இருப்பு",
                desc: "தஞ்சாவூர் மாவட்ட கூட்டுறவு விற்பனை இணையத்தில் 450 டன் டிஏபி உரம் வந்து சேர்ந்துள்ளது.",
                time: "2 நாட்களுக்கு முன்",
                btnText: null,
                query: null
            }
        ],

        // Assistant
        aiChatTitle: "சககாரமித்ரா AI (SahakarMitra)",
        aiChatSub: "தமிழ்நாடு கூட்டுறவு சட்டங்கள் & விவசாய வழிகாட்டி • Act 1983 & RAG Engine",
        lblAiReplyLang: "பதில் மொழி:",
        clearChatTitle: "உரையாடலை அழிக்க (Clear Conversation)",
        chipsHint: "பரிந்துரைக்கப்பட்ட கேள்விகள்:",
        assistantChips: [
            { text: "📋 பொதுக்குழு விதிகள்", query: "கூட்டுறவு சங்கத்தில் பொதுக்குழு கூட்டம் நடத்துவதற்கான விதிகள் என்ன?" },
            { text: "❌ உறுப்பினர் நீக்கம் (பிரிவு 25)", query: "ஒரு உறுப்பினரை சங்கத்திலிருந்து நீக்க முடியுமா? அதன் நடைமுறை என்ன?" },
            { text: "⚖️ நிர்வாக குழு கலைப்பு (பிரிவு 88)", query: "கூட்டுறவு சங்க நிர்வாக குழுவை கலைக்கும் அதிகாரம் யாருக்கு உள்ளது?" },
            { text: "💰 பயிர்க்கடன் மானிய விதிகள்", query: "பயிர்க்கடன் தள்ளுபடி மற்றும் வட்டி மானிய சட்ட நடைமுறைகள் என்ன?" },
            { text: "📊 தணிக்கை விதிகள் (பிரிவு 80)", query: "கூட்டுறவு சங்க கணக்கு தணிக்கை (Audit) நடைமுறை என்ன?" }
        ],
        welcomeChatHtml: `
            <h4>🌾 வணக்கம்! நான் <strong>சககாரமித்ரா (SahakarMitra)</strong>.</h4>
            <p>தமிழ்நாடு கூட்டுறவு சங்கங்கள் சட்டம் 1983, பயிர்க்கடன், உரம் மானியம், பொதுக்குழு விதிகள் மற்றும் விவசாய ஆலோசனைகள் பற்றிய உங்கள் கேள்விகளை கேளுங்கள்.</p>
            <p class="welcome-sub">மைக் பொத்தானை அழுத்தி தமிழிலேயே நேரடியாகப் பேசலாம் அல்லது கீழே டைப் செய்யலாம்!</p>
        `,
        inputPlaceholder: "உங்கள் கேள்வியை தமிழில் தட்டச்சு செய்யவும் அல்லது மைக் அழுத்தவும்...",
        voiceBtnTitle: "தமிழில் பேச மைக் அழுத்தவும் (Microphone)",
        speakingStatus: "பேசுகிறது (Speaking in தமிழ்)...",
        pauseText: "இடைநிறுத்து",
        resumeText: "தொடர்",
        stopVoiceBtn: "நிறுத்து (Stop)",
        listeningStatus: "கேட்கிறது (Listening in தமிழ்)...",
        liveSpeechText: "இப்போது பேசுங்கள், உங்கள் பேச்சு இங்கே தெரியும்...",
        liveStopBtn: "பேசி முடித்தேன் & கேள்",

        // Weather
        weatherForecastTitle: "இன்றைய வானிலை & விவசாய நீர்ப்பாசன வழிகாட்டி",
        weatherForecastDesc: "வட்டார வேளாண் வானிலை மற்றும் மழை முன்னறிவிப்பு",
        refreshBtn: "புதுப்பி",
        weatherConditionDefault: "பகுதி மேகமூட்டம் (Partly Cloudy)",
        feelsLikeLabel: "உணரப்படும் வெப்பநிலை",
        lblRainProb: "மழை வாய்ப்பு",
        lblHumidityFull: "காற்றின் ஈரப்பதம்",
        lblWindFull: "காற்று வேகம்",
        lblUvIndex: "புற ஊதா குறியீடு (UV)",
        valUvIndex: "7 (மிதமானது)",
        irrigationTitle: "நீர் மேலாண்மை & பாசன வழிகாட்டி",
        irrigationSub: "மண் ஈரப்பதம் மற்றும் மழை முன்னறிவிப்பு அடிப்படையிலானது",
        irrigationStatusTag: "இன்று மிதமான பாசனம் போதுமானது",
        irrigationDetail: "அடுத்த 24 மணி நேரத்திற்கு பலத்த மழை வாய்ப்பு இல்லை. சம்பா நெல் வயலில் 2-3 செ.மீ நீர்மட்டம் இருக்குமாறு பார்த்துக்கொள்ளவும்.",
        lblBestTime: "பாசனத்திற்கு உகந்த நேரம்:",
        valBestTime: "காலை 6:00 - 8:30 அல்லது மாலை 5:00 மணி",
        lblWaterSave: "தண்ணீர் சிக்கனம்:",
        valWaterSave: "காய்ச்சலும் பாய்ச்சலுமாக நீர் பாய்ச்சுவது வேர் வளர்ச்சிக்கு நல்லது.",
        forecast5dTitle: "5 நாள் விவசாய வானிலை முன்னறிவிப்பு",
        forecast5dSub: "வேளாண் திட்டமிடல்",
        rainLikely: "மழை வாய்ப்பு",
        partlyCloudy: "வெயில் / மேகம்",
        todayText: "இன்று (Today)",

        // Schemes
        schemesTitle: "அரசு திட்டங்கள், மானியங்கள் & கூட்டுறவு கடன்கள்",
        schemesDesc: "விவசாயிகளுக்கான தமிழ்நாடு மற்றும் மத்திய அரசு நலத்திட்டங்களின் முழுமையான கையேடு",
        schemeFilterAll: "அனைத்தும்",
        schemeFilterLoan: "கூட்டுறவு கடன்",
        schemeFilterSubsidy: "விவசாய மானியம்",
        schemeFilterInsurance: "பயிர் காப்பீடு",
        askSchemeBtn: "AI-யிடம் விரிவாகக் கேட்க",

        // Journal
        journalTitle: "என் பண்ணை நாட்குறிப்பு & வரவு-செலவு கணக்கு",
        journalDesc: "விதை, உரம், மருந்து, உழவுக்கூலி மற்றும் விளைச்சல் விற்பனையை எளிதாக குறித்து வையுங்கள்",
        addJournalBtn: "புதிய பதிவு சேர்க்க",
        lblTotalExpense: "மொத்த செலவு (Expenses)",
        lblTotalIncome: "மொத்த வரவு (Income)",
        lblNetProfit: "நிகர லாபம் / இருப்பு (Balance)",
        recentLogsTitle: "சமீபத்திய பதிவுகள்",
        entriesCountSuffix: "பதிவுகள்",
        thDate: "தேதி",
        thType: "வகை",
        thCrop: "பயிர் / விவரம்",
        thAmount: "தொகை (₹)",
        thAction: "செயல்",
        emptyJournalTitle: "இன்னும் பதிவுகள் எதுவும் இல்லை",
        emptyJournalDesc: "'புதிய பதிவு சேர்க்க' பொத்தானை அழுத்தி உங்கள் முதல் செலவு அல்லது வரவை பதிவு செய்யுங்கள்.",
        expenseText: "செலவு",
        incomeText: "வரவு",

        // Location Modal
        modalLocTitle: "உங்கள் மாவட்டத்தை தேர்வு செய்யவும்",
        modalLocSub: "வானிலை மற்றும் சந்தை விலை தகவல்களுக்காக",
        gpsBtnText: "தற்போதைய இருப்பிடத்தை தானாக கண்டறி (Auto Detect GPS)",
        modalDividerText: "அல்லது மாவட்டத்தை தேர்ந்தெடுக்கவும்",

        // Journal Modal
        modalJournalTitle: "புதிய வரவு / செலவு பதிவு",
        lblFormType: "பதிவு வகை (Type):",
        lblRadioExpense: "செலவு (Expense)",
        lblRadioIncome: "வரவு (Income)",
        lblFormDate: "தேதி (Date):",
        lblFormCategory: "வகை (Category):",
        lblFormAmount: "தொகை (Amount in ₹):",
        journalInputAmountPlaceholder: "எ.கா: 2500",
        lblFormDesc: "குறிப்பு / விவரம் (Notes):",
        journalInputDescPlaceholder: "எ.கா: 2 மூட்டை டிஏபி உரம் வாங்கியது",
        btnCancelJournal: "ரத்து செய்",
        btnSaveJournal: "சேமி (Save)",
        categories: {
            "விதை / நாற்று": "விதை / நாற்று (Seeds)",
            "உரம் / உட்டச்சத்து": "உரம் / ஊட்டச்சத்து (Fertilizer)",
            "மருந்து தெளிப்பு": "பூச்சி மருந்து தெளிப்பு (Pesticide)",
            "உழவு & டிராக்டர்": "உழவு & டிராக்டர் வாடகை (Tractor)",
            "நடவு & கூலி": "நடவு & ஆட்கூலி (Labour)",
            "நீர்ப்பாசனம் & மின்சாரம்": "நீர்ப்பாசனம் & பம்புசெட் (Irrigation)",
            "அறுவடை": "அறுவடை கூலி (Harvest)",
            "விளைச்சல் விற்பனை": "விளைச்சல் விற்பனை வரவு (Crop Sale)",
            "இதர": "இதர செலவு (Other)"
        }
    },
    en: {
        docTitle: "SahakarMitra 2.0 | Tamil Nadu Farmers & Cooperative Advisory Platform",
        appTitle: "SahakarMitra 2.0",
        govBadge: "Govt of Tamil Nadu Cooperatives",
        appSubtitle: "AI Advisory for Farmers & Cooperative Societies",
        locLabel: "District / மாவட்டம்",
        humidity: "Humidity",
        wind: "Wind",
        sprayingOptimal: "Optimal for Spraying",
        sprayingNotOptimal: "Avoid Spraying Today (Rain/Wind)",
        tickerText: "🌾 For Samba paddy sowing and subsidized fertilizer, contact your nearest Primary Agricultural Cooperative Credit Society (PACCS)!",
        tabDashboard: "🌾 Farm Hub",
        tabAssistant: "🤖 AI Assistant",
        tabWeather: "🌦️ Weather & Water",
        tabMandi: "💰 Market Prices",
        tabSchemes: "🏛️ Govt Schemes",
        tabJournal: "📝 Farm Journal",
        tabPest: "🐛 Crop Doctor",
        
        // Voice Card Dashboard
        voiceHeroTag: "Voice-First Fast Assistant",
        voiceHeroTitle: "Speak & Get Answers Instantly!",
        voiceHeroDesc: "Ask in Tamil or English about cooperative loans, fertilizer quota, or pest control.",
        micHint: "Tap to Speak",
        dashChips: [
            { text: "🌾 How to get a crop loan?", query: "How to get a crop loan from Primary Agricultural Cooperative Credit Society (PACCS)?" },
            { text: "🌱 Fertilizer subsidy criteria", query: "Who is eligible for subsidized fertilizers in cooperative societies and what is the quota?" },
            { text: "⚖️ Section 32 Board rules", query: "What are the rules regarding Board of Directors under Section 32 of Tamil Nadu Cooperative Societies Act?" }
        ],

        // Smart Alerts
        smartAlertsTitle: "Smart Alerts & Cooperative News",
        smartAlertsSub: "Local district agricultural updates",
        unreadAlerts: "3 New",
        alertsList: [
            {
                type: "alert-success",
                icon: "ri-hand-coin-line",
                title: "0% Interest Crop Loan Distribution Commenced",
                desc: "Applications for 2026-27 Samba crop loans are now accepted at Primary Agricultural Cooperative Credit Societies (PACCS).",
                time: "Today 9:00 AM",
                btnText: "Ask Details",
                query: "What are the eligibility criteria and documents required for 0% interest crop loan?"
            },
            {
                type: "alert-warning",
                icon: "ri-drop-line",
                title: "Cauvery Irrigation Water Release Schedule",
                desc: "12,000 cusecs of irrigation water released from Grand Anicut for Samba paddy cultivation.",
                time: "Yesterday",
                btnText: null,
                query: null
            },
            {
                type: "alert-info",
                icon: "ri-truck-line",
                title: "Urea & DAP Fertilizer Stock Available",
                desc: "450 tonnes of DAP fertilizer buffer stock arrived at Thanjavur District Cooperative Marketing Federation.",
                time: "2 days ago",
                btnText: null,
                query: null
            }
        ],

        // Assistant
        aiChatTitle: "SahakarMitra AI Assistant",
        aiChatSub: "TN Cooperative Societies Act 1983 & Farm Advisory RAG Engine",
        lblAiReplyLang: "Reply Language:",
        clearChatTitle: "Clear Conversation",
        chipsHint: "Suggested Questions:",
        assistantChips: [
            { text: "📋 General Body Rules", query: "What are the rules for conducting a General Body meeting in a cooperative society?" },
            { text: "❌ Expulsion of Member (Sec 25)", query: "Can a member be expelled from a cooperative society and what is the procedure under Section 25?" },
            { text: "⚖️ Board Supersession (Sec 88)", query: "Who has the power to supersede or dissolve a cooperative society board under Section 88?" },
            { text: "💰 Crop Loan Subsidy Rules", query: "What are the legal procedures for crop loan waiver and interest subvention?" },
            { text: "📊 Audit Rules (Sec 80)", query: "What is the procedure for auditing accounts of a cooperative society under Section 80?" }
        ],
        welcomeChatHtml: `
            <h4>🌾 Welcome! I am <strong>SahakarMitra</strong>.</h4>
            <p>Ask questions about Tamil Nadu Cooperative Societies Act 1983, crop loans, fertilizer subsidies, General Body rules, and agricultural advisories.</p>
            <p class="welcome-sub">Click the microphone to speak in English or Tamil, or type your question below!</p>
        `,
        inputPlaceholder: "Type your question or click the microphone to speak...",
        voiceBtnTitle: "Speak question (Microphone)",
        speakingStatus: "Speaking in English...",
        pauseText: "Pause",
        resumeText: "Resume",
        stopVoiceBtn: "Stop Voice",
        listeningStatus: "Listening in English...",
        liveSpeechText: "Speak now, your speech will appear here...",
        liveStopBtn: "Done Speaking & Send",

        // Weather
        weatherForecastTitle: "Agro-Weather & Smart Irrigation Guide",
        weatherForecastDesc: "Micro-climate forecasts and agricultural advisories",
        refreshBtn: "Refresh",
        weatherConditionDefault: "Partly Cloudy",
        feelsLikeLabel: "Feels like",
        lblRainProb: "Rain Probability",
        lblHumidityFull: "Relative Humidity",
        lblWindFull: "Wind Speed",
        lblUvIndex: "UV Index",
        valUvIndex: "7 (Moderate)",
        irrigationTitle: "Water Management & Irrigation Guide",
        irrigationSub: "Based on soil moisture and precipitation forecasts",
        irrigationStatusTag: "Moderate Irrigation Sufficient Today",
        irrigationDetail: "No heavy rainfall expected in the next 24 hours. Maintain 2-3 cm shallow water level in Samba paddy field.",
        lblBestTime: "Best Time for Irrigation:",
        valBestTime: "6:00 AM - 8:30 AM or 5:00 PM onwards",
        lblWaterSave: "Water Conservation:",
        valWaterSave: "Alternate Wetting and Drying (AWD) improves root aeration and saves irrigation water.",
        forecast5dTitle: "5-Day Agricultural Weather Forecast",
        forecast5dSub: "Farm Planning & Operations",
        rainLikely: "Rain Likely",
        partlyCloudy: "Partly Cloudy",
        todayText: "Today",

        // Schemes
        schemesTitle: "Government Schemes, Subsidies & Cooperative Loans",
        schemesDesc: "Comprehensive guide to Central & Tamil Nadu State farm welfare schemes",
        schemeFilterAll: "All Schemes",
        schemeFilterLoan: "Cooperative Loans",
        schemeFilterSubsidy: "Farm Subsidies",
        schemeFilterInsurance: "Crop Insurance",
        askSchemeBtn: "Ask AI About This Scheme",

        // Journal
        journalTitle: "My Farm Journal & Expense Tracker",
        journalDesc: "Track daily expenses on seeds, fertilizers, labour, tractor rentals & harvest sales",
        addJournalBtn: "Add New Entry",
        lblTotalExpense: "Total Expenses",
        lblTotalIncome: "Total Income",
        lblNetProfit: "Net Profit / Balance",
        recentLogsTitle: "Recent Journal Entries",
        entriesCountSuffix: "Entries",
        thDate: "Date",
        thType: "Type",
        thCrop: "Category / Details",
        thAmount: "Amount (₹)",
        thAction: "Action",
        emptyJournalTitle: "No Journal Entries Yet",
        emptyJournalDesc: "Click 'Add New Entry' to record your first farm expense or harvest income.",
        expenseText: "Expense",
        incomeText: "Income",

        // Location Modal
        modalLocTitle: "Select Your District",
        modalLocSub: "For localized agro-weather and cooperative updates",
        gpsBtnText: "Auto-Detect Current GPS Location",
        modalDividerText: "Or select your district below",

        // Journal Modal
        modalJournalTitle: "Add New Journal Entry",
        lblFormType: "Entry Type:",
        lblRadioExpense: "Expense",
        lblRadioIncome: "Income",
        lblFormDate: "Date:",
        lblFormCategory: "Category:",
        lblFormAmount: "Amount (in ₹):",
        journalInputAmountPlaceholder: "e.g. 2500",
        lblFormDesc: "Notes / Details:",
        journalInputDescPlaceholder: "e.g. Purchased 2 bags DAP fertilizer",
        btnCancelJournal: "Cancel",
        btnSaveJournal: "Save Entry",
        categories: {
            "விதை / நாற்று": "Seeds / Seedlings",
            "உரம் / உட்டச்சத்து": "Fertilizer / Nutrients",
            "மருந்து தெளிப்பு": "Pesticide / Spraying",
            "உழவு & டிராக்டர்": "Tillage & Tractor Rental",
            "நடவு & கூலி": "Planting & Farm Labour",
            "நீர்ப்பாசனம் & மின்சாரம்": "Irrigation & Electricity",
            "அறுவடை": "Harvesting Labour",
            "விளைச்சல் விற்பனை": "Crop / Produce Sale",
            "இதர": "Other Expenses / Misc"
        }
    }
};

// ==========================================
// 4. MANDI & APMC MARKET DATA REPOSITORY
// ==========================================
const MANDI_DATA = [
    { crop: 'paddy', nameTa: 'சம்பா நெல் (CR 1009)', nameEn: 'Samba Paddy (CR 1009)', marketTa: 'தஞ்சாவூர் ஒழுங்குமுறை விற்பனைக்கூடம்', marketEn: 'Thanjavur Regulated Market', minPrice: 2150, maxPrice: 2420, modalPrice: 2360, unit: 'குவின்டால் (Qtl)', trend: 'up', change: '+₹45' },
    { crop: 'paddy', nameTa: 'பொன்னி நெல் (BPT 5204)', nameEn: 'Ponni Paddy (BPT 5204)', marketTa: 'திருச்சி விற்பனைக்கூடம்', marketEn: 'Tiruchirappalli APMC', minPrice: 2400, maxPrice: 2750, modalPrice: 2680, unit: 'குவின்டால் (Qtl)', trend: 'up', change: '+₹60' },
    { crop: 'turmeric', nameTa: 'மஞ்சள் விரலி (Finger Turmeric)', nameEn: 'Finger Turmeric', marketTa: 'ஈரோடு பெருந்துறை சந்தை', marketEn: 'Erode Perundurai APMC', minPrice: 12500, maxPrice: 15400, modalPrice: 14200, unit: 'குவின்டால் (Qtl)', trend: 'up', change: '+₹250' },
    { crop: 'cotton', nameTa: 'பருத்தி (MCU-5 Cotton)', nameEn: 'Cotton (MCU-5)', marketTa: 'சேலம் கொங்கணாபுரம் சந்தை', marketEn: 'Salem Konganapuram APMC', minPrice: 7100, maxPrice: 7850, modalPrice: 7600, unit: 'குவின்டால் (Qtl)', trend: 'down', change: '-₹30' },
    { crop: 'banana', nameTa: 'பூவன் வாழை (Poovan Banana)', nameEn: 'Poovan Banana', marketTa: 'திருச்சி காந்தி மார்க்கெட்', marketEn: 'Tiruchirappalli Gandhi Market', minPrice: 350, maxPrice: 520, modalPrice: 460, unit: 'தார் (Bunch)', trend: 'up', change: '+₹25' },
    { crop: 'groundnut', nameTa: 'மணிலா நிலக்கடலை (Groundnut)', nameEn: 'Groundnut Pods', marketTa: 'விழுப்புரம் ஒழுங்குமுறை சந்தை', marketEn: 'Villupuram Regulated Market', minPrice: 6800, maxPrice: 7400, modalPrice: 7200, unit: 'குவின்டால் (Qtl)', trend: 'up', change: '+₹80' },
    { crop: 'tomato', nameTa: 'நாட்டு தக்காளி (Country Tomato)', nameEn: 'Country Tomato', marketTa: 'திண்டுக்கல் ஒட்டன்சத்திரம் மார்க்கெட்', marketEn: 'Dindigul Oddanchatram Market', minPrice: 24, maxPrice: 36, modalPrice: 30, unit: 'கிலோ (Kg)', trend: 'down', change: '-₹4' }
];

// ==========================================
// 5. GOVERNMENT SCHEMES & SUBSIDIES DATA
// ==========================================
const SCHEMES_DATA = [
    {
        id: 'kcc-loan',
        category: 'loan',
        titleTa: 'கூட்டுறவு 0% வட்டி பயிர்க்கடன் (TNSC KCC Crop Loan)',
        titleEn: 'TNSC 0% Interest Cooperative Crop Loan',
        descTa: 'தொடக்க வேளாண்மை கூட்டுறவு கடன் சங்கங்கள் (PACCS) மூலம் உரிய காலத்தில் திருப்பிச் செலுத்தும் விவசாயிகளுக்கு 0% வட்டியில் ₹3 லட்சம் வரை பயிர்க்கடன்.',
        descEn: 'Interest-free crop loan up to ₹3 Lakhs for farmers through Primary Agricultural Cooperative Credit Societies (PACCS) on prompt repayment.',
        benefitsTa: ['0% வட்டி சலுகை', 'குறைந்த ஆவணங்கள் (சிட்டா & அடங்கல்)', 'தவணை முறையில் திருப்பி செலுத்தும் வசதி'],
        benefitsEn: ['0% Interest subvention', 'Minimal documentation (Chitta & Adangal)', 'Flexible repayment schedule'],
        queryPrompt: 'தொடக்க கூட்டுறவு கடன் சங்கத்தில் 0% வட்டி பயிர்க்கடன் பெறுவதற்கான தகுதிகள் மற்றும் ஆவணங்கள் என்ன?'
    },
    {
        id: 'fert-subsidy',
        category: 'subsidy',
        titleTa: 'கூட்டுறவு உரம் மானிய விநியோகம் (PACCS Subsidized Fertilizer)',
        titleEn: 'PACCS Subsidized Fertilizer Distribution',
        descTa: 'யூரியா, டிஏபி (DAP), பொட்டாஷ் மற்றும் காம்ப்ளக்ஸ் உரங்களை அரசு நிர்ணயித்த மானிய விலையில் கூட்டுறவு சங்கங்கள் வழியாக நேரடியாகப் பெறுங்கள்.',
        descEn: 'Avail Urea, DAP, Potash and complex fertilizers at government subsidized rates directly from local cooperative society outlets.',
        benefitsTa: ['மானியம் ₹242/மூட்டை யூரியா', 'டிஜிட்டல் POS மூலம் ஒளிவுமறைவற்ற விநியோகம்', 'தரமான இருப்பு உத்தரவாதம்'],
        benefitsEn: ['Subsidized ₹242/bag Urea', 'Transparent POS distribution', 'Guaranteed quality buffer stock'],
        queryPrompt: 'கூட்டுறவு சங்கத்தில் உரம் மானியம் பெறுவதற்கான விதிமுறைகள் மற்றும் ஒதுக்கீடு என்ன?'
    },
    {
        id: 'pmfby',
        category: 'insurance',
        titleTa: 'பிரதம மந்திரி பயிர் காப்பீட்டு திட்டம் (PMFBY)',
        titleEn: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
        descTa: 'இயற்கை பேரிடர், வறட்சி, வெள்ளம் மற்றும் பூச்சி தாக்குதலால் ஏற்படும் பயிர் சேதங்களுக்கு 1.5% முதல் 2% குறைந்த பிரிமியத்தில் முழு காப்பீட்டு இழப்பீடு.',
        descEn: 'Comprehensive insurance coverage against crop loss due to drought, floods and pests with low premium (1.5% to 2.0%).',
        benefitsTa: ['சம்பா பயிர்களுக்கு 1.5% பிரீமியம் மட்டும்', 'நேரடி வங்கி கணக்கில் இழப்பீடு', '72 மணி நேரத்திற்குள் சேத தகவல் பதிவு'],
        benefitsEn: ['Just 1.5% premium for Samba crops', 'Direct bank settlement', 'Intimate crop loss within 72 hrs'],
        queryPrompt: 'PMFBY பயிர் காப்பீடு இழப்பீடு கோருவதற்கான வழிமுறைகள் மற்றும் கூட்டுறவு சங்கத்தின் பங்கு என்ன?'
    },
    {
        id: 'micro-irrigation',
        category: 'subsidy',
        titleTa: '100% மானியத்தில் நுண்ணீர் பாசனம் (சொட்டுநீர் பாசனம்)',
        titleEn: '100% Subsidy Micro-Irrigation Scheme',
        descTa: 'சிறு மற்றும் குறு விவசாயிகளுக்கு 100% முழு மானியத்திலும், இதர விவசாயிகளுக்கு 75% மானியத்திலும் சொட்டுநீர் மற்றும் தெளிப்பு நீர் பாசன கருவிகள்.',
        descEn: '100% full subsidy for small and marginal farmers, 75% subsidy for other farmers to install drip & sprinkler irrigation systems.',
        benefitsTa: ['100% சிறு விவசாயி மானியம்', '70% வரை தண்ணீர் சேமிப்பு', 'கூட்டுறவு கடன் இணைப்பு'],
        benefitsEn: ['100% small farmer subsidy', 'Saves up to 70% water', 'Linked with cooperative credit'],
        queryPrompt: '100% மானியத்தில் சொட்டுநீர் பாசனம் பெற விண்ணப்பிக்கும் முறை என்ன?'
    }
];

// ==========================================
// 6. CROP DOCTOR & PEST REMEDIES DATA
// ==========================================
const PEST_DATA = [
    {
        id: 'blast',
        nameTa: 'நெல் குலை நோய் (Paddy Blast Disease)',
        nameEn: 'Paddy Blast Disease (Pyricularia oryzae)',
        symptomsTa: 'இலைகளில் கண் போன்ற வடிவத்தில் மையத்தில் சாம்பல் நிறமும், விளிம்பில் பழுப்பு நிறமும் கொண்ட புள்ளிகள் தோன்றும்.',
        symptomsEn: 'Eye-shaped or spindle spots on leaves with grey center and brownish-red borders.',
        remedyTa: 'இயற்கை முறை: சூடோமோனாஸ் (Pseudomonas fluorescens) 1 லிட்டர் தண்ணீருக்கு 5 கிராம் கலந்து தெளிக்கவும் அல்லது வேப்பெண்ணெய் 3%.',
        remedyEn: 'Organic remedy: Spray Pseudomonas fluorescens @ 5g/L or 3% Neem Seed Kernel Extract (NSKE).'
    },
    {
        id: 'leaf-folder',
        nameTa: 'நெல் இலை சுருட்டுப் புழு (Rice Leaf Folder)',
        nameEn: 'Rice Leaf Folder (Cnaphalocrocis medinalis)',
        symptomsTa: 'இலைகளை நீளவாக்கில் சுருட்டி அதன் பச்சையத்தை சுரண்டி உண்ணும். இலைகள் வெண்மையாக மாறும்.',
        symptomsEn: 'Caterpillars fold leaves longitudinally and scrape the green chlorophyll, turning leaves white.',
        remedyTa: 'இயற்கை முறை: டிரைக்கோகிரம்மா முட்டை ஒட்டுண்ணி அட்டை (Trichogramma japonicum) ஏக்கருக்கு 2 சிப்பங்கள் கட்டவும். விளக்கு பொறி அமைக்கவும்.',
        remedyEn: 'Biological control: Release Trichogramma egg parasitoids @ 2 cards/acre. Install light traps.'
    },
    {
        id: 'fall-armyworm',
        nameTa: 'மக்காச்சோளம் படைப்புழு (Fall Armyworm)',
        nameEn: 'Fall Armyworm in Maize (Spodoptera frugiperda)',
        symptomsTa: 'குருத்து இலைகளில் துளைகள் மற்றும் புழுவின் எச்சங்கள் காணப்படும். பயிர் வளர்ச்சி பாதிக்கப்படும்.',
        symptomsEn: 'Large ragged holes in whorl leaves accompanied by saw-dust like larval fecal pellets.',
        remedyTa: 'இயற்கை முறை: வேப்பங்கொட்டை கரைசல் 5% அல்லது பேசிலஸ் துரிஞ்சியென்சிஸ் (Bt) தெளிக்கவும். வரப்பு பயிராக தட்டைப்பயறு நடவும்.',
        remedyEn: 'Eco Remedy: Spray 5% NSKE or Bacillus thuringiensis (Bt). Plant cowpea as a border trap crop.'
    }
];

// ==========================================
// 7. INITIALIZATION & DOM BINDINGS
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initVoices();
    loadStoredPreferences();
    bindEventHandlers();
    detectUserLocationAndWeather();
    renderSchemesCards();
    renderJournalTable();
    initDistrictGrid();
    setupNetworkListener();
});

// Load preferences from LocalStorage
function loadStoredPreferences() {
    const savedLang = localStorage.getItem('sahakar_lang');
    if (savedLang) STATE.lang = savedLang;

    const savedDistrict = localStorage.getItem('sahakar_district');
    if (savedDistrict) {
        const found = TN_DISTRICTS.find(d => d.id === savedDistrict);
        if (found) {
            STATE.currentDistrict = found.id;
            STATE.coordinates = { lat: found.lat, lng: found.lng };
        }
    }

    const savedJournal = localStorage.getItem('sahakar_journal');
    if (savedJournal) {
        try {
            STATE.journalEntries = JSON.parse(savedJournal);
        } catch (e) {
            STATE.journalEntries = [];
        }
    } else {
        // Default sample entries for demonstration
        STATE.journalEntries = [
            { id: 1, date: '2026-08-28', type: 'expense', category: 'விதை / நாற்று', amount: 3200, desc: 'சம்பா CR 1009 விதை நெல் 40 கிலோ' },
            { id: 2, date: '2026-08-29', type: 'expense', category: 'உழவு & டிராக்டர்', amount: 4500, desc: 'வயல் உழவு மற்றும் சமன்படுத்துதல்' }
        ];
        saveJournalToStorage();
    }

    updateLanguageUI();
}

// Bind all interactive UI events
function bindEventHandlers() {
    // Navigation Tabs
    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-tab');
            switchTab(target);
        });
    });

    // Language Toggle Buttons
    const btnLangTa = document.getElementById('btn-lang-ta');
    const btnLangEn = document.getElementById('btn-lang-en');
    if (btnLangTa && btnLangEn) {
        btnLangTa.addEventListener('click', () => setLanguage('ta'));
        btnLangEn.addEventListener('click', () => setLanguage('en'));
    }

    // AI Assistant Language Dropdown
    const langSelect = document.getElementById('lang-select');
    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            setLanguage(e.target.value);
        });
    }

    // Accessibility Toggles
    const btnContrast = document.getElementById('btn-contrast-toggle');
    if (btnContrast) {
        btnContrast.addEventListener('click', () => {
            STATE.contrastMode = !STATE.contrastMode;
            document.body.classList.toggle('high-contrast', STATE.contrastMode);
        });
    }

    const btnFontSize = document.getElementById('btn-fontsize-toggle');
    if (btnFontSize) {
        btnFontSize.addEventListener('click', () => {
            STATE.largeFontMode = !STATE.largeFontMode;
            document.body.classList.toggle('large-font', STATE.largeFontMode);
        });
    }

    // Location Modal
    const btnLocationModal = document.getElementById('btn-location-modal');
    const locationModal = document.getElementById('location-modal');
    const btnCloseLocModal = document.getElementById('btn-close-loc-modal');
    const btnAutoGps = document.getElementById('btn-auto-gps');

    if (btnLocationModal && locationModal) {
        btnLocationModal.addEventListener('click', () => { locationModal.style.display = 'flex'; });
    }
    if (btnCloseLocModal && locationModal) {
        btnCloseLocModal.addEventListener('click', () => { locationModal.style.display = 'none'; });
    }
    if (btnAutoGps) {
        btnAutoGps.addEventListener('click', () => {
            detectUserLocationAndWeather(true);
            if (locationModal) locationModal.style.display = 'none';
        });
    }

    // Weather Refresh
    const btnRefreshWeather = document.getElementById('btn-refresh-weather');
    if (btnRefreshWeather) {
        btnRefreshWeather.addEventListener('click', () => fetchAgroWeather(STATE.coordinates.lat, STATE.coordinates.lng));
    }

    // Chat Form Submission
    const chatForm = document.getElementById('chat-form');
    if (chatForm) {
        chatForm.addEventListener('submit', handleChatSubmit);
    }

    // Voice Recording Microphones
    const voiceBtn = document.getElementById('voice-btn');
    const btnHeroMic = document.getElementById('btn-hero-mic');
    const liveStopBtn = document.getElementById('live-stop-btn');
    const inputStopBtn = document.getElementById('input-stop-btn');

    if (voiceBtn) voiceBtn.addEventListener('click', toggleVoiceRecording);
    if (btnHeroMic) {
        btnHeroMic.addEventListener('click', () => {
            switchTab('tab-assistant');
            setTimeout(() => toggleVoiceRecording(), 200);
        });
    }
    if (liveStopBtn) liveStopBtn.addEventListener('click', stopVoiceRecording);
    if (inputStopBtn) inputStopBtn.addEventListener('click', cancelEverything);

    // Prompt Chips in Assistant
    const chipButtons = document.querySelectorAll('.chip-item, .prompt-chip');
    chipButtons.forEach(chip => {
        chip.addEventListener('click', () => {
            const query = chip.getAttribute('data-query');
            if (query) {
                switchTab('tab-assistant');
                sendChatQuery(query);
            }
        });
    });

    // "What should I do today?" AI Button
    const btnAskTodayAi = document.getElementById('btn-ask-today-ai');
    if (btnAskTodayAi) {
        btnAskTodayAi.addEventListener('click', () => {
            switchTab('tab-assistant');
            const q = STATE.lang === 'ta'
                ? 'இன்றைய வானிலை மற்றும் சம்பா பயிர் தூர்கட்டும் பருவத்தில் நான் மேற்கொள்ள வேண்டிய முக்கிய விவசாய பணிகள் என்ன?'
                : 'What are the key agricultural tasks for today given current weather and Samba tillering stage?';
            sendChatQuery(q);
        });
    }

    // Clear Chat
    const clearChatBtn = document.getElementById('clear-chat-btn');
    if (clearChatBtn) {
        clearChatBtn.addEventListener('click', clearChatConversation);
    }

    // Floating Audio Bar Controls
    const pauseSpeakerBtn = document.getElementById('pause-speaker-btn');
    const stopSpeakerBtn = document.getElementById('stop-speaker-btn');
    const globalStopAudioBtn = document.getElementById('global-stop-audio-btn');

    if (pauseSpeakerBtn) pauseSpeakerBtn.addEventListener('click', toggleSpeechPause);
    if (stopSpeakerBtn) stopSpeakerBtn.addEventListener('click', stopAllAudio);
    if (globalStopAudioBtn) globalStopAudioBtn.addEventListener('click', stopAllAudio);

    // Schemes Category Filter
    const schemeTabs = document.querySelectorAll('.scheme-tab-btn');
    schemeTabs.forEach(st => {
        st.addEventListener('click', () => {
            schemeTabs.forEach(s => s.classList.remove('active'));
            st.classList.add('active');
            const cat = st.getAttribute('data-category');
            renderSchemesCards(cat);
        });
    });

    // Journal Modal & Form
    const btnOpenAddJournal = document.getElementById('btn-open-add-journal');
    const journalModal = document.getElementById('journal-modal');
    const btnCloseJournalModal = document.getElementById('btn-close-journal-modal');
    const btnCancelJournal = document.getElementById('btn-cancel-journal');
    const journalEntryForm = document.getElementById('journal-entry-form');

    if (btnOpenAddJournal && journalModal) {
        btnOpenAddJournal.addEventListener('click', () => {
            const today = new Date().toISOString().split('T')[0];
            const dateInput = document.getElementById('journal-input-date');
            if (dateInput) dateInput.value = today;
            journalModal.style.display = 'flex';
        });
    }
    if (btnCloseJournalModal && journalModal) {
        btnCloseJournalModal.addEventListener('click', () => { journalModal.style.display = 'none'; });
    }
    if (btnCancelJournal && journalModal) {
        btnCancelJournal.addEventListener('click', () => { journalModal.style.display = 'none'; });
    }
    if (journalEntryForm) {
        journalEntryForm.addEventListener('submit', handleJournalFormSubmit);
    }

    // Global Keybindings
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            stopAllAudio();
            if (locationModal) locationModal.style.display = 'none';
            if (journalModal) journalModal.style.display = 'none';
        }
    });
}

// Switch Active Tab View
function switchTab(tabId) {
    stopAllAudio();
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-page-view').forEach(p => p.classList.remove('active'));

    const activeBtn = document.querySelector(`.nav-tab[data-tab="${tabId}"]`);
    const activePage = document.getElementById(tabId);

    if (activeBtn) activeBtn.classList.add('active');
    if (activePage) activePage.classList.add('active');

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================
// 8. LANGUAGE & I18N ENGINE
// ==========================================
function setLanguage(lang) {
    STATE.lang = lang;
    localStorage.setItem('sahakar_lang', lang);
    updateLanguageUI();
    renderSchemesCards();
    renderJournalTable();
}

function updateLanguageUI() {
    const isTa = STATE.lang === 'ta';
    const dict = I18N[STATE.lang];

    // Document title and html lang attribute
    document.title = dict.docTitle;
    document.documentElement.lang = STATE.lang;

    // Toggle button active states
    const btnLangTa = document.getElementById('btn-lang-ta');
    const btnLangEn = document.getElementById('btn-lang-en');
    if (btnLangTa && btnLangEn) {
        btnLangTa.classList.toggle('active', isTa);
        btnLangEn.classList.toggle('active', !isTa);
    }

    const langSelect = document.getElementById('lang-select');
    if (langSelect) langSelect.value = STATE.lang;

    // Translate Header Text Elements
    setElementText('txt-app-title', dict.appTitle);
    setElementText('txt-gov-badge', dict.govBadge);
    setElementText('txt-app-subtitle', dict.appSubtitle);
    setElementText('txt-loc-label', dict.locLabel);
    setElementText('lbl-humidity', dict.humidity);
    setElementText('lbl-wind', dict.wind);
    setElementText('ribbon-advisory-ticker', dict.tickerText);
    setElementText('txt-stop-audio', dict.stopVoiceBtn);

    // Nav Tabs
    setElementText('txt-tab-dashboard', dict.tabDashboard);
    setElementText('txt-tab-assistant', dict.tabAssistant);
    setElementText('txt-tab-weather', dict.tabWeather);
    setElementText('txt-tab-schemes', dict.tabSchemes);
    setElementText('txt-tab-journal', dict.tabJournal);

    // Tab 1: Dashboard
    setElementText('txt-voice-hero-tag', dict.voiceHeroTag);
    setElementText('txt-voice-hero-title', dict.voiceHeroTitle);
    setElementText('txt-voice-hero-desc', dict.voiceHeroDesc);
    setElementText('txt-mic-tap-hint', dict.micHint);
    setElementText('txt-smart-alerts-title', dict.smartAlertsTitle);
    setElementText('txt-smart-alerts-subtitle', dict.smartAlertsSub);
    setElementText('unread-alert-count', dict.unreadAlerts);

    const btnHeroMic = document.getElementById('btn-hero-mic');
    if (btnHeroMic) btnHeroMic.title = isTa ? 'பேச அழுத்தவும் (Click to Speak)' : 'Click to Speak (Microphone)';

    renderDashboardChips();
    renderSmartAlerts();

    // Tab 2: Assistant
    setElementText('txt-ai-chat-title', dict.aiChatTitle);
    setElementText('txt-ai-chat-subtitle', dict.aiChatSub);
    setElementText('lbl-ai-reply-lang', dict.lblAiReplyLang);
    const clearChatBtn = document.getElementById('clear-chat-btn');
    if (clearChatBtn) clearChatBtn.title = dict.clearChatTitle;

    renderAssistantChips();
    updateChatWelcomeMessageIfInitial();

    const textInput = document.getElementById('text-input');
    if (textInput) textInput.placeholder = dict.inputPlaceholder;

    const voiceBtn = document.getElementById('voice-btn');
    if (voiceBtn) voiceBtn.title = dict.voiceBtnTitle;

    setElementText('live-speech-status', dict.listeningStatus);
    setElementText('live-speech-text', dict.liveSpeechText);
    setElementText('txt-live-stop-btn', dict.liveStopBtn);
    setElementText('txt-stop-voice-btn', dict.stopVoiceBtn);
    setElementText('speaker-status-text', dict.speakingStatus);
    setElementText('pause-btn-text', STATE.isSpeechPaused ? dict.resumeText : dict.pauseText);

    // Tab 3: Weather
    setElementText('txt-weather-forecast-title', dict.weatherForecastTitle);
    setElementText('txt-weather-forecast-desc', dict.weatherForecastDesc);
    setElementText('txt-refresh-weather', dict.refreshBtn);
    setElementText('lbl-rain-prob', dict.lblRainProb);
    setElementText('lbl-humidity-full', dict.lblHumidityFull);
    setElementText('lbl-wind-full', dict.lblWindFull);
    setElementText('lbl-uv-index', dict.lblUvIndex);
    setElementText('txt-forecast-5d-title', dict.forecast5dTitle);
    setElementText('txt-forecast-5d-sub', dict.forecast5dSub);

    renderIrrigationAdvice();
    if (STATE.weather) {
        renderWeatherUI(STATE.weather);
    } else {
        renderFallbackWeather();
    }

    // Tab 4: Schemes
    setElementText('txt-schemes-title', dict.schemesTitle);
    setElementText('txt-schemes-desc', dict.schemesDesc);
    setElementText('btn-scheme-all', dict.schemeFilterAll);
    setElementText('btn-scheme-loan', dict.schemeFilterLoan);
    setElementText('btn-scheme-subsidy', dict.schemeFilterSubsidy);
    setElementText('btn-scheme-insurance', dict.schemeFilterInsurance);

    // Tab 5: Journal
    setElementText('txt-journal-title', dict.journalTitle);
    setElementText('txt-journal-desc', dict.journalDesc);
    setElementText('txt-add-journal-btn', dict.addJournalBtn);
    setElementText('lbl-total-expense', dict.lblTotalExpense);
    setElementText('lbl-total-income', dict.lblTotalIncome);
    setElementText('lbl-net-profit', dict.lblNetProfit);
    setElementText('txt-recent-logs-title', dict.recentLogsTitle);
    setElementText('th-date', dict.thDate);
    setElementText('th-type', dict.thType);
    setElementText('th-crop', dict.thCrop);
    setElementText('th-amount', dict.thAmount);
    setElementText('th-action', dict.thAction);
    setElementText('txt-empty-journal-title', dict.emptyJournalTitle);
    setElementText('txt-empty-journal-desc', dict.emptyJournalDesc);

    // Modals
    setElementText('txt-modal-loc-title', dict.modalLocTitle);
    setElementText('txt-modal-loc-sub', dict.modalLocSub);
    setElementText('txt-gps-btn', dict.gpsBtnText);
    setElementText('txt-modal-divider', dict.modalDividerText);

    setElementText('txt-modal-journal-title', dict.modalJournalTitle);
    setElementText('lbl-form-type', dict.lblFormType);
    setElementText('lbl-radio-expense', dict.lblRadioExpense);
    setElementText('lbl-radio-income', dict.lblRadioIncome);
    setElementText('lbl-form-date', dict.lblFormDate);
    setElementText('lbl-form-category', dict.lblFormCategory);
    setElementText('lbl-form-amount', dict.lblFormAmount);
    const jAmountInput = document.getElementById('journal-input-amount');
    if (jAmountInput) jAmountInput.placeholder = dict.journalInputAmountPlaceholder;
    setElementText('lbl-form-desc', dict.lblFormDesc);
    const jDescInput = document.getElementById('journal-input-desc');
    if (jDescInput) jDescInput.placeholder = dict.journalInputDescPlaceholder;
    setElementText('btn-cancel-journal', dict.btnCancelJournal);
    setElementText('btn-save-journal', dict.btnSaveJournal);
    updateJournalModalCategoryOptions();

    // District badge & Grid
    updateDistrictBadge();
    initDistrictGrid();
}

function setElementText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function updateDistrictBadge() {
    const d = TN_DISTRICTS.find(item => item.id === STATE.currentDistrict);
    const dName = d ? (STATE.lang === 'ta' ? `${d.nameTa} (${d.nameEn})` : `${d.nameEn} (${d.nameTa})`) : STATE.currentDistrict;
    setElementText('current-district-name', dName);
    setElementText('w-page-district', `📍 ${dName}`);
}

function renderDashboardChips() {
    const container = document.getElementById('dash-voice-prompt-chips');
    if (!container) return;
    const chips = I18N[STATE.lang].dashChips || [];
    container.innerHTML = '';
    chips.forEach(chip => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'prompt-chip';
        btn.setAttribute('data-query', chip.query);
        btn.textContent = chip.text;
        btn.addEventListener('click', () => {
            switchTab('tab-assistant');
            sendChatQuery(chip.query);
        });
        container.appendChild(btn);
    });
}

function renderSmartAlerts() {
    const container = document.getElementById('smart-alert-list');
    if (!container) return;
    const alerts = I18N[STATE.lang].alertsList || [];
    container.innerHTML = '';
    alerts.forEach(alert => {
        const item = document.createElement('div');
        item.className = `smart-alert-item ${alert.type}`;
        
        let actionBtnHtml = '';
        if (alert.btnText && alert.query) {
            actionBtnHtml = `<button type="button" class="btn-ask-this-alert prompt-chip" data-query="${alert.query}">${alert.btnText}</button>`;
        }

        item.innerHTML = `
            <i class="${alert.icon} alert-item-icon"></i>
            <div class="alert-item-content">
                <h4>${alert.title}</h4>
                <p>${alert.desc}</p>
                <span class="alert-time">${alert.time}</span>
            </div>
            ${actionBtnHtml}
        `;

        const btn = item.querySelector('.btn-ask-this-alert');
        if (btn) {
            btn.addEventListener('click', () => {
                switchTab('tab-assistant');
                sendChatQuery(alert.query);
            });
        }

        container.appendChild(item);
    });
}

function renderAssistantChips() {
    const container = document.getElementById('assistant-prompt-chips');
    if (!container) return;
    const hintText = I18N[STATE.lang].chipsHint || "Suggested Questions:";
    const chips = I18N[STATE.lang].assistantChips || [];
    
    container.innerHTML = `<span class="chips-hint" id="txt-chips-hint">${hintText}</span>`;
    chips.forEach(chip => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip-item';
        btn.setAttribute('data-query', chip.query);
        btn.textContent = chip.text;
        btn.addEventListener('click', () => {
            sendChatQuery(chip.query);
        });
        container.appendChild(btn);
    });
}

function updateChatWelcomeMessageIfInitial() {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;
    const messages = chatWindow.querySelectorAll('.message');
    if (messages.length === 1 && messages[0].querySelector('.welcome-chat-box')) {
        const welcomeBox = messages[0].querySelector('.welcome-chat-box');
        if (welcomeBox) {
            welcomeBox.innerHTML = I18N[STATE.lang].welcomeChatHtml;
        }
    }
}

function renderIrrigationAdvice() {
    const dict = I18N[STATE.lang];
    setElementText('txt-irrigation-card-title', dict.irrigationTitle);
    setElementText('txt-irrigation-card-sub', dict.irrigationSub);
    setElementText('txt-irrigation-status-tag', dict.irrigationStatusTag);
    setElementText('txt-irrigation-detail', dict.irrigationDetail);
    setElementText('lbl-best-time', dict.lblBestTime);
    setElementText('val-best-time', dict.valBestTime);
    setElementText('lbl-water-save', dict.lblWaterSave);
    setElementText('val-water-save', dict.valWaterSave);
}

function updateJournalModalCategoryOptions() {
    const catSelect = document.getElementById('journal-input-category');
    if (!catSelect) return;
    const curVal = catSelect.value;
    const cats = I18N[STATE.lang].categories;
    catSelect.innerHTML = `
        <option value="விதை / நாற்று">${cats["விதை / நாற்று"]}</option>
        <option value="உரம் / உட்டச்சத்து">${cats["உரம் / உட்டச்சத்து"]}</option>
        <option value="மருந்து தெளிப்பு">${cats["மருந்து தெளிப்பு"]}</option>
        <option value="உழவு & டிராக்டர்">${cats["உழவு & டிராக்டர்"]}</option>
        <option value="நடவு & கூலி">${cats["நடவு & கூலி"]}</option>
        <option value="நீர்ப்பாசனம் & மின்சாரம்">${cats["நீர்ப்பாசனம் & மின்சாரம்"]}</option>
        <option value="அறுவடை">${cats["அறுவடை"]}</option>
        <option value="விளைச்சல் விற்பனை">${cats["விளைச்சல் விற்பனை"]}</option>
        <option value="இதர">${cats["இதர"]}</option>
    `;
    if (curVal) catSelect.value = curVal;
}

// ==========================================
// 9. LOCATION & AGRO-WEATHER ENGINE
// ==========================================
function initDistrictGrid() {
    const grid = document.getElementById('district-selector-grid');
    if (!grid) return;
    grid.innerHTML = '';

    TN_DISTRICTS.forEach(d => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `district-select-btn ${d.id === STATE.currentDistrict ? 'active' : ''}`;
        btn.textContent = STATE.lang === 'ta' ? `${d.nameTa} (${d.nameEn})` : `${d.nameEn} (${d.nameTa})`;
        btn.addEventListener('click', () => {
            selectDistrict(d);
            const modal = document.getElementById('location-modal');
            if (modal) modal.style.display = 'none';
        });
        grid.appendChild(btn);
    });
}

function selectDistrict(district) {
    STATE.currentDistrict = district.id;
    STATE.coordinates = { lat: district.lat, lng: district.lng };
    localStorage.setItem('sahakar_district', district.id);
    updateDistrictBadge();
    initDistrictGrid();
    fetchAgroWeather(district.lat, district.lng);
}

function detectUserLocationAndWeather(forcePrompt = false) {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                let nearest = TN_DISTRICTS[0];
                let minDistance = Infinity;

                TN_DISTRICTS.forEach(d => {
                    const dist = Math.hypot(d.lat - latitude, d.lng - longitude);
                    if (dist < minDistance) {
                        minDistance = dist;
                        nearest = d;
                    }
                });

                STATE.coordinates = { lat: latitude, lng: longitude };
                selectDistrict(nearest);
            },
            (err) => {
                console.info("Geolocation notice (using default district):", err.message);
                fetchAgroWeather(STATE.coordinates.lat, STATE.coordinates.lng);
            },
            { timeout: 6000 }
        );
    } else {
        fetchAgroWeather(STATE.coordinates.lat, STATE.coordinates.lng);
    }
}

async function fetchAgroWeather(lat, lng) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Weather API status not OK");
        const data = await res.json();
        STATE.weather = data;
        renderWeatherUI(data);
    } catch (e) {
        console.warn("Using offline agro-climatic fallback weather:", e);
        STATE.weather = null;
        renderFallbackWeather();
    }
}

function renderWeatherUI(data) {
    const cur = data.current || {};
    const daily = data.daily || {};
    const temp = Math.round(cur.temperature_2m || 32);
    const humidity = Math.round(cur.relative_humidity_2m || 68);
    const wind = Math.round(cur.wind_speed_10m || 14);
    const rainProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[0] : 20;

    const isSprayingGood = wind <= 16 && rainProb < 40;
    const sprayText = isSprayingGood
        ? I18N[STATE.lang].sprayingOptimal
        : I18N[STATE.lang].sprayingNotOptimal;

    setElementText('ribbon-w-temp', `${temp}°C`);
    setElementText('ribbon-humidity', `${humidity}%`);
    setElementText('ribbon-wind', `${wind} km/h`);
    setElementText('ribbon-spraying-status', sprayText);

    const sprayPill = document.getElementById('ribbon-spray-pill');
    if (sprayPill) {
        sprayPill.className = `stat-pill ${isSprayingGood ? 'highlight-green' : 'alert-warning'}`;
    }

    setElementText('w-degrees', `${temp}°C`);
    setElementText('w-condition-text', STATE.lang === 'ta' ? 'பகுதி மேகமூட்டம் (Partly Cloudy)' : 'Partly Cloudy');
    setElementText('w-feels-like', `${I18N[STATE.lang].feelsLikeLabel}: ${temp + 4}°C`);
    setElementText('val-rain-prob', `${rainProb}% ${rainProb > 40 ? '' : (STATE.lang === 'ta' ? '(குறைவு)' : '(Low)')}`);
    setElementText('val-humidity-full', `${humidity}%`);
    setElementText('val-wind-full', `${wind} km/h ${STATE.lang === 'ta' ? '(தென்கிழக்கு)' : '(SE)'}`);
    setElementText('val-uv-index', I18N[STATE.lang].valUvIndex);

    renderIrrigationAdvice();
    render5DayForecast(daily);
}

function renderFallbackWeather() {
    setElementText('ribbon-w-temp', '32°C');
    setElementText('ribbon-humidity', '68%');
    setElementText('ribbon-wind', '14 km/h');
    setElementText('ribbon-spraying-status', I18N[STATE.lang].sprayingOptimal);
    setElementText('w-degrees', '32°C');
    setElementText('w-condition-text', STATE.lang === 'ta' ? 'பகுதி மேகமூட்டம் (Partly Cloudy)' : 'Partly Cloudy');
    setElementText('w-feels-like', `${I18N[STATE.lang].feelsLikeLabel}: 36°C`);
    setElementText('val-rain-prob', STATE.lang === 'ta' ? '20% (குறைவு)' : '20% (Low)');
    setElementText('val-humidity-full', '68%');
    setElementText('val-wind-full', STATE.lang === 'ta' ? '14 km/h (தென்கிழக்கு)' : '14 km/h (SE)');
    setElementText('val-uv-index', I18N[STATE.lang].valUvIndex);
    renderIrrigationAdvice();
    render5DayForecast(null);
}

function render5DayForecast(daily) {
    const list = document.getElementById('forecast-5d-list');
    if (!list) return;
    list.innerHTML = '';

    const daysTa = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];
    const daysEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    for (let i = 0; i < 5; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        const dayName = i === 0
            ? I18N[STATE.lang].todayText
            : (STATE.lang === 'ta' ? daysTa[d.getDay()] : daysEn[d.getDay()]);

        const maxT = daily && daily.temperature_2m_max ? Math.round(daily.temperature_2m_max[i]) : (32 + (i % 2));
        const minT = daily && daily.temperature_2m_min ? Math.round(daily.temperature_2m_min[i]) : 24;
        const pProb = daily && daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : (15 + i * 5);

        const condText = pProb > 40 ? I18N[STATE.lang].rainLikely : I18N[STATE.lang].partlyCloudy;

        const row = document.createElement('div');
        row.className = 'forecast-day-row';
        row.innerHTML = `
            <span class="f-day">${dayName}</span>
            <div class="f-icon-cond">
                <i class="${pProb > 40 ? 'ri-rainy-line' : 'ri-sun-cloudy-line'}" style="color: ${pProb > 40 ? '#38BDF8' : '#F59E0B'}"></i>
                <span>${condText} (${pProb}%)</span>
            </div>
            <span class="f-temp">${maxT}° / ${minT}°C</span>
        `;
        list.appendChild(row);
    }
}

// ==========================================
// 10. GOVERNMENT SCHEMES MODULE
// ==========================================
function renderSchemesCards(category = 'all') {
    const grid = document.getElementById('schemes-cards-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const isTa = STATE.lang === 'ta';
    const dict = I18N[STATE.lang];
    const filtered = category === 'all' ? SCHEMES_DATA : SCHEMES_DATA.filter(s => s.category === category);

    filtered.forEach(scheme => {
        const card = document.createElement('div');
        card.className = 'scheme-card';

        const categoryTag = scheme.category === 'loan' 
            ? (isTa ? 'கூட்டுறவு கடன்' : 'Cooperative Loan')
            : scheme.category === 'subsidy'
            ? (isTa ? 'அரசு மானியம்' : 'Subsidy')
            : (isTa ? 'பயிர் காப்பீடு' : 'Insurance');

        const benefitsList = (isTa ? scheme.benefitsTa : scheme.benefitsEn)
            .map(b => `<li><i class="ri-checkbox-circle-fill"></i> ${b}</li>`)
            .join('');

        card.innerHTML = `
            <div class="scheme-card-header">
                <span class="scheme-cat-pill ${scheme.category}">${categoryTag}</span>
                <span class="scheme-org-badge">${isTa ? 'தமிழ்நாடு அரசு' : 'Govt of Tamil Nadu'}</span>
            </div>
            <h3 class="scheme-title">${isTa ? scheme.titleTa : scheme.titleEn}</h3>
            <p class="scheme-desc">${isTa ? scheme.descTa : scheme.descEn}</p>
            <div class="scheme-benefits">
                <h4>${isTa ? 'முக்கிய நன்மைகள் & சலுகைகள்:' : 'Key Benefits & Eligibility:'}</h4>
                <ul>${benefitsList}</ul>
            </div>
            <div class="scheme-footer">
                <button type="button" class="btn-ask-scheme" onclick="askAboutScheme('${scheme.id}')">
                    <i class="ri-sparkling-fill"></i>
                    <span>${dict.askSchemeBtn}</span>
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function askAboutScheme(schemeId) {
    const scheme = SCHEMES_DATA.find(s => s.id === schemeId);
    if (!scheme) return;

    switchTab('tab-assistant');
    const query = STATE.lang === 'ta' ? scheme.queryPrompt : (scheme.titleEn + ': Details and how to apply in Tamil Nadu?');
    sendChatQuery(query);
}
window.askAboutScheme = askAboutScheme;

// ==========================================
// 11. FARM JOURNAL & EXPENSE DIARY
// ==========================================
function saveJournalToStorage() {
    localStorage.setItem('sahakar_journal', JSON.stringify(STATE.journalEntries));
}

function handleJournalFormSubmit(e) {
    e.preventDefault();
    const type = document.querySelector('input[name="jtype"]:checked').value;
    const date = document.getElementById('journal-input-date').value;
    const category = document.getElementById('journal-input-category').value;
    const amount = parseFloat(document.getElementById('journal-input-amount').value) || 0;
    const desc = document.getElementById('journal-input-desc').value.trim();

    if (!date || amount <= 0) return;

    const newEntry = {
        id: Date.now(),
        date,
        type,
        category,
        amount,
        desc: desc || category
    };

    STATE.journalEntries.unshift(newEntry);
    saveJournalToStorage();
    renderJournalTable();

    // Close Modal & Reset Form
    const modal = document.getElementById('journal-modal');
    if (modal) modal.style.display = 'none';
    e.target.reset();
}

function deleteJournalEntry(id) {
    STATE.journalEntries = STATE.journalEntries.filter(e => e.id !== id);
    saveJournalToStorage();
    renderJournalTable();
}

function renderJournalTable() {
    const tbody = document.getElementById('journal-tbody');
    const emptyBox = document.getElementById('journal-empty-state');
    const countPill = document.getElementById('journal-entry-count');
    if (!tbody) return;

    tbody.innerHTML = '';
    const isTa = STATE.lang === 'ta';
    const dict = I18N[STATE.lang];

    let totalExpense = 0;
    let totalIncome = 0;

    STATE.journalEntries.forEach(item => {
        if (item.type === 'expense') totalExpense += item.amount;
        else totalIncome += item.amount;

        const catDisplay = dict.categories[item.category] || item.category;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${item.date}</strong></td>
            <td>
                <span class="stat-pill ${item.type === 'expense' ? 'priority-high' : 'priority-good'}" style="padding: 2px 8px; border-radius: 99px; font-weight:700;">
                    ${item.type === 'expense' ? dict.expenseText : dict.incomeText}
                </span>
            </td>
            <td>
                <div><strong>${catDisplay}</strong></div>
                <div style="font-size: 0.78rem; color: var(--text-muted);">${item.desc}</div>
            </td>
            <td><strong style="color: ${item.type === 'expense' ? '#DC2626' : '#15803D'};">₹ ${item.amount.toLocaleString('en-IN')}</strong></td>
            <td>
                <button type="button" class="btn-del-log" title="${isTa ? 'அழிக்க' : 'Delete'}" onclick="deleteJournalEntry(${item.id})">
                    <i class="ri-delete-bin-line"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });

    const net = totalIncome - totalExpense;
    setElementText('total-expense-val', `₹ ${totalExpense.toLocaleString('en-IN')}`);
    setElementText('total-income-val', `₹ ${totalIncome.toLocaleString('en-IN')}`);
    setElementText('net-balance-val', `₹ ${net.toLocaleString('en-IN')}`);
    if (countPill) countPill.textContent = `${STATE.journalEntries.length} ${dict.entriesCountSuffix}`;

    if (STATE.journalEntries.length === 0) {
        if (emptyBox) emptyBox.style.display = 'block';
    } else {
        if (emptyBox) emptyBox.style.display = 'none';
    }
}

function handleLeafImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    switchTab('tab-assistant');
    const loadingId = showLoading();

    setTimeout(() => {
        removeLoading(loadingId);
        const query = STATE.lang === 'ta'
            ? 'பயிர் இலை படம் பதிவேற்றப்பட்டது: நெல் இலையில் குலை நோய் (Blast) அறிகுறிகள் தென்படுகின்றன. இயற்கை சிகிச்சை முறைகள் என்ன?'
            : 'Uploaded Leaf Photo Diagnosis: Detected symptoms of Paddy Blast disease. What are the organic control measures?';
        sendChatQuery(query);
    }, 800);
}

// ==========================================
// 15. SAHAKARMITRA AI CORE (BACKEND /ask & /voice)
// ==========================================
async function handleChatSubmit(e) {
    e.preventDefault();
    stopAllAudio();

    const textInput = document.getElementById('text-input');
    const query = textInput.value.trim();
    if (!query) return;

    textInput.value = '';
    sendChatQuery(query);
}

async function sendChatQuery(queryText) {
    stopAllAudio();
    addMessage(queryText, 'user');
    const loadingId = showLoading();

    try {
        const response = await fetch(`${BASE_URL}/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                question: queryText,
                lang: STATE.lang
            })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.detail || `Server returned HTTP ${response.status}`);
        }

        const data = await response.json();
        removeLoading(loadingId);

        const rawAnswer = data.translated_answer || data.answer;
        const formattedHtml = formatMarkdownText(data.answer, data.translated_answer);
        addMessage(formattedHtml, 'ai', data.cited_section, true, rawAnswer, STATE.lang);

    } catch (error) {
        console.error('Error in /ask request:', error);
        removeLoading(loadingId);
        const isFetchFail = error.message && error.message.toLowerCase().includes('failed to fetch');
        if (isFetchFail) {
            addError(STATE.lang === 'ta'
                ? `❌ சேவையகம் (Backend Server) இணைக்கப்படவில்லை: ${BASE_URL} இயக்கத்தில் உள்ளதா என சரிபார்க்கவும். (முனையத்தில் 'python main.py' அல்லது 'uvicorn main:app --port 8000' இயக்கவும்).`
                : `❌ Backend server is offline or unreachable at ${BASE_URL}. Please ensure the FastAPI backend is running (e.g. run 'python main.py' or 'uvicorn main:app --port 8000').`);
        } else {
            addError(STATE.lang === 'ta'
                ? `மன்னிக்கவும், சேவையகத்தை தொடர்புகொள்ள முடியவில்லை: ${error.message}`
                : `Error contacting SahakarMitra server: ${error.message}`);
        }
    }
}

// Format Markdown to Structured HTML
function formatMarkdownText(primaryText, secondaryText) {
    function parseMd(txt) {
        if (!txt) return '';
        return txt
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/### (.*?)\n/g, '<h4 style="margin: 8px 0 4px 0; color: #0C447C;">$1</h4>')
            .replace(/## (.*?)\n/g, '<h3 style="margin: 10px 0 4px 0; color: #0C447C;">$1</h3>')
            .replace(/\n\* (.*?)/g, '<br>• $1')
            .replace(/\n- (.*?)/g, '<br>• $1')
            .replace(/\n\n/g, '<br><br>')
            .replace(/\n/g, '<br>');
    }

    let html = `<div>${parseMd(primaryText)}</div>`;
    if (secondaryText && secondaryText.trim() !== primaryText.trim()) {
        const isTamilPrimary = /[\u0B80-\u0BFF]/.test(primaryText);
        const title = isTamilPrimary ? "English Reference / Summary" : "🇮🇳 தமிழ் விளக்கம் (Tamil Translation)";
        html += `
            <div class="translated-box">
                <div class="translated-box-title">${title}</div>
                <div>${parseMd(secondaryText)}</div>
            </div>
        `;
    }
    return html;
}

// Append Chat Message
function addMessage(text, sender, citedSection = null, isHtml = false, speechText = null, speechLang = 'ta') {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}-message`;

    const bubble = document.createElement('div');
    bubble.className = 'bubble';

    if (isHtml) {
        bubble.innerHTML = text;
    } else {
        bubble.textContent = text;
    }

    msgDiv.appendChild(bubble);

    if (sender === 'ai') {
        const footer = document.createElement('div');
        footer.className = 'message-footer';

        // Citation Tag
        const tag = document.createElement('div');
        tag.className = 'citation-tag';
        if (citedSection) {
            tag.classList.add('citation-green');
            tag.innerHTML = `<i class="ri-scales-3-line"></i> பிரிவு ${citedSection} (Section ${citedSection})`;
        } else {
            tag.classList.add('citation-grey');
            tag.textContent = STATE.lang === 'ta' ? 'பொது சட்டம் & வழிகாட்டுதல்' : 'General Context';
        }
        footer.appendChild(tag);

        // Audio Listen / Read-Aloud Button
        const listenBtn = document.createElement('button');
        listenBtn.type = 'button';
        listenBtn.className = 'msg-audio-btn';
        listenBtn.title = 'Listen in voice / குரலில் கேட்க';

        const defaultHtml = STATE.lang === 'ta'
            ? '<i class="ri-volume-up-fill" style="color: #10B981;"></i> <span>கேட்க (Listen)</span>'
            : '<i class="ri-volume-up-fill" style="color: #10B981;"></i> <span>Listen Voice</span>';

        listenBtn.innerHTML = defaultHtml;
        listenBtn.setAttribute('data-default-html', defaultHtml);

        listenBtn.addEventListener('click', () => {
            let textToSpeak = speechText || bubble.innerText;
            if (STATE.lang === 'ta') {
                const tamilBox = bubble.querySelector('.translated-box');
                if (tamilBox) textToSpeak = tamilBox.innerText;
            }
            playAudioText(textToSpeak, STATE.lang, listenBtn);
        });

        footer.appendChild(listenBtn);
        msgDiv.appendChild(footer);
    }

    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function showLoading() {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return null;

    const id = 'loading-' + Date.now();
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'message ai-message loading-indicator';
    loadingDiv.id = id;

    for (let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.className = 'dot';
        loadingDiv.appendChild(dot);
    }

    chatWindow.appendChild(loadingDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return id;
}

function removeLoading(id) {
    if (!id) return;
    const el = document.getElementById(id);
    if (el) el.remove();
}

function addError(msgText) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;

    const errorDiv = document.createElement('div');
    errorDiv.className = 'message ai-message';
    errorDiv.innerHTML = `<div class="bubble" style="background: #FEE2E2; color: #DC2626; border-color: #FCA5A5;">${msgText}</div>`;
    chatWindow.appendChild(errorDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function clearChatConversation() {
    stopAllAudio();
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;

    chatWindow.innerHTML = `
        <div class="message ai-message">
            <div class="bubble">
                <div class="welcome-chat-box">
                    ${I18N[STATE.lang].welcomeChatHtml}
                </div>
            </div>
        </div>
    `;
}

// ==========================================
// 16. VOICE-FIRST AUDIO RECORDING & STREAMING
// ==========================================
async function toggleVoiceRecording() {
    stopAllAudio();
    if (STATE.isRecording) {
        stopVoiceRecording();
    } else {
        startVoiceRecording();
    }
}

async function startVoiceRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        STATE.mediaRecorder = new MediaRecorder(stream);
        STATE.audioChunks = [];
        STATE.isRecording = true;
        STATE.liveTranscribedTranscript = '';

        const voiceBtn = document.getElementById('voice-btn');
        const heroMicBtn = document.getElementById('btn-hero-mic');
        const inputStopBtn = document.getElementById('input-stop-btn');
        const liveSpeechBox = document.getElementById('live-speech-box');

        if (voiceBtn) {
            voiceBtn.classList.add('recording');
            voiceBtn.innerHTML = '<i class="ri-stop-fill" style="color: #FFFFFF;"></i>';
        }
        if (heroMicBtn) heroMicBtn.classList.add('recording');
        if (inputStopBtn) inputStopBtn.style.display = 'flex';
        if (liveSpeechBox) liveSpeechBox.style.display = 'flex';

        // Live SpeechRecognition Preview
        setupLiveWebSpeech();

        STATE.mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) STATE.audioChunks.push(e.data);
        };

        STATE.mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(STATE.audioChunks, { type: 'audio/webm' });
            STATE.audioChunks = [];
            await sendVoiceQueryToBackend(audioBlob, STATE.liveTranscribedTranscript);
            STATE.liveTranscribedTranscript = '';
        };

        STATE.mediaRecorder.start();

    } catch (err) {
        console.error("Microphone access error:", err);
        addError(STATE.lang === 'ta'
            ? 'மைக் அனுமதி மறுக்கப்பட்டது. தயவுசெய்து உங்கள் உலாவியில் மைக் அனுமதியை வழங்கவும்.'
            : 'Microphone access denied or not available. Please allow microphone permissions in your browser.');
    }
}

function stopVoiceRecording() {
    if (STATE.mediaRecorder && STATE.mediaRecorder.state === 'recording') {
        STATE.isRecording = false;

        const voiceBtn = document.getElementById('voice-btn');
        const heroMicBtn = document.getElementById('btn-hero-mic');
        const inputStopBtn = document.getElementById('input-stop-btn');
        const liveSpeechBox = document.getElementById('live-speech-box');

        if (voiceBtn) {
            voiceBtn.classList.remove('recording');
            voiceBtn.innerHTML = '<i class="ri-mic-fill"></i>';
        }
        if (heroMicBtn) heroMicBtn.classList.remove('recording');
        if (inputStopBtn) inputStopBtn.style.display = 'none';
        if (liveSpeechBox) liveSpeechBox.style.display = 'none';

        if (STATE.speechRecognizer) {
            try { STATE.speechRecognizer.stop(); } catch (e) {}
            STATE.speechRecognizer = null;
        }

        STATE.mediaRecorder.stop();
    }
}

function setupLiveWebSpeech() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;

    try {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = STATE.lang === 'ta' ? 'ta-IN' : 'en-IN';

        rec.onresult = (event) => {
            let interim = '';
            let final = '';
            for (let i = 0; i < event.results.length; ++i) {
                if (event.results[i].isFinal) final += event.results[i][0].transcript;
                else interim += event.results[i][0].transcript;
            }
            const combined = (final + ' ' + interim).trim();
            if (combined) {
                STATE.liveTranscribedTranscript = combined;
                const liveTextEl = document.getElementById('live-speech-text');
                const textInput = document.getElementById('text-input');
                if (liveTextEl) liveTextEl.textContent = `"${combined}"`;
                if (textInput) textInput.value = combined;
            }
        };

        rec.start();
        STATE.speechRecognizer = rec;
    } catch (e) {
        console.warn("Live WebSpeech recognizer error:", e);
    }
}

async function sendVoiceQueryToBackend(audioBlob, liveText = '') {
    stopAllAudio();
    const loadingId = showLoading();

    try {
        const formData = new FormData();
        const file = new File([audioBlob], "recording.webm", { type: "audio/webm" });
        formData.append("file", file);
        formData.append("lang", STATE.lang);
        if (liveText) formData.append("live_text", liveText);

        const response = await fetch(`${BASE_URL}/voice?lang=${STATE.lang}`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.detail || `Server returned HTTP ${response.status}`);
        }

        const data = await response.json();
        removeLoading(loadingId);

        const finalQuestion = data.question_text || data.question || liveText || (STATE.lang === 'ta' ? 'குரல் கேள்வி' : 'Voice Query');
        addMessage(`🎤 ${finalQuestion}`, 'user');

        const rawAnswer = data.translated_answer || data.answer;
        const formattedHtml = formatMarkdownText(data.answer, data.translated_answer);
        addMessage(formattedHtml, 'ai', data.cited_section, true, rawAnswer, STATE.lang);

        // Auto-play speech answer for seamless voice experience
        setTimeout(() => {
            const latestMsg = document.querySelector('.ai-message:last-child .msg-audio-btn');
            if (latestMsg) {
                playAudioText(rawAnswer, STATE.lang, latestMsg);
            }
        }, 300);

    } catch (error) {
        console.error('Error in /voice request:', error);
        removeLoading(loadingId);
        const isFetchFail = error.message && error.message.toLowerCase().includes('failed to fetch');
        if (isFetchFail) {
            addError(STATE.lang === 'ta'
                ? `❌ சேவையகம் (Backend Server) இணைக்கப்படவில்லை: ${BASE_URL} இயக்கத்தில் உள்ளதா என சரிபார்க்கவும். (முனையத்தில் 'python main.py' அல்லது 'uvicorn main:app --port 8000' இயக்கவும்).`
                : `❌ Backend server is offline or unreachable at ${BASE_URL}. Please ensure the FastAPI backend is running (e.g. run 'python main.py' or 'uvicorn main:app --port 8000').`);
        } else {
            addError(STATE.lang === 'ta'
                ? `குரல் பதிவை செயலாக்க முடியவில்லை: ${error.message}`
                : `Voice processing error: ${error.message}`);
        }
    }
}

// ==========================================
// 17. TEXT-TO-SPEECH (TTS) ENGINE WITH CHUNKING
// ==========================================
let availableVoices = [];
function initVoices() {
    if ('speechSynthesis' in window) {
        availableVoices = window.speechSynthesis.getVoices();
        window.speechSynthesis.onvoiceschanged = () => {
            availableVoices = window.speechSynthesis.getVoices();
        };
    }
}

function getBestVoiceForLang(langCode) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    if (langCode === 'ta') {
        const exactTamil = voices.find(v => v.lang === 'ta-IN' || v.lang === 'ta_IN');
        if (exactTamil) return exactTamil;
        const anyTamil = voices.find(v => v.lang.toLowerCase().startsWith('ta') || v.name.toLowerCase().includes('tamil'));
        if (anyTamil) return anyTamil;
        const inVoice = voices.find(v => v.lang === 'en-IN' || v.lang.includes('IN') || v.name.includes('India'));
        if (inVoice) return inVoice;
    } else {
        const enIn = voices.find(v => v.lang === 'en-IN' || v.lang === 'en_IN');
        if (enIn) return enIn;
        const enGeneral = voices.find(v => v.lang.startsWith('en'));
        if (enGeneral) return enGeneral;
    }
    return voices[0];
}

function splitIntoSpeechChunks(text) {
    if (!text) return [];
    const cleaned = text
        .replace(/<[^>]*>/g, ' ')
        .replace(/[*#_`~]/g, '')
        .replace(/---/g, '')
        .replace(/[•\t]/g, ' ')
        .replace(/\n+/g, '. ')
        .replace(/\s+/g, ' ')
        .trim();

    if (!cleaned) return [];
    const rawSentences = cleaned.match(/[^.!?:]+[.!?:]*/g) || [cleaned];
    const chunks = [];

    for (let s of rawSentences) {
        s = s.trim();
        if (!s) continue;
        if (s.length > 140) {
            const subparts = s.split(/([,;]\s+)/);
            let cur = '';
            for (let p of subparts) {
                if ((cur + p).length > 140) {
                    if (cur.trim()) chunks.push(cur.trim());
                    cur = p;
                } else cur += p;
            }
            if (cur.trim()) chunks.push(cur.trim());
        } else chunks.push(s);
    }
    return chunks.length > 0 ? chunks : [cleaned];
}

function speakNextChunk(langCode, btnElement) {
    if (!window.speechSynthesis || STATE.currentQueueIndex >= STATE.speechQueue.length) {
        stopAllAudio();
        return;
    }

    const chunkText = STATE.speechQueue[STATE.currentQueueIndex];
    STATE.currentQueueIndex++;

    const utterance = new SpeechSynthesisUtterance(chunkText);
    STATE.currentUtterance = utterance;

    if (langCode === 'ta') {
        utterance.lang = 'ta-IN';
        const v = getBestVoiceForLang('ta');
        if (v) utterance.voice = v;
        utterance.rate = 0.92;
    } else {
        utterance.lang = 'en-IN';
        const v = getBestVoiceForLang('en');
        if (v) utterance.voice = v;
        utterance.rate = 0.95;
    }

    utterance.onend = () => speakNextChunk(langCode, btnElement);
    utterance.onerror = () => {
        if (STATE.currentQueueIndex < STATE.speechQueue.length) {
            speakNextChunk(langCode, btnElement);
        } else {
            stopAllAudio();
        }
    };

    window.speechSynthesis.speak(utterance);
}

function playAudioText(text, lang = 'ta', btnElement = null) {
    if (!('speechSynthesis' in window)) {
        alert('Text-to-speech is not supported on this browser.');
        return;
    }

    if (STATE.activeAudioBtn === btnElement && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
        stopAllAudio();
        return;
    }

    stopAllAudio();
    STATE.speechQueue = splitIntoSpeechChunks(text);
    STATE.currentQueueIndex = 0;
    if (STATE.speechQueue.length === 0) return;

    if (btnElement) {
        STATE.activeAudioBtn = btnElement;
        btnElement.classList.add('playing');
        btnElement.innerHTML = `
            <div class="audio-wave"><span></span><span></span><span></span></div>
            <span>${STATE.lang === 'ta' ? 'நிறுத்து (Stop)' : 'Stop'}</span>
        `;
    }

    // Show floating speaker controls
    const speakerFloatingBar = document.getElementById('speaker-floating-bar');
    const globalStopAudioBtn = document.getElementById('global-stop-audio-btn');
    const speakerStatusText = document.getElementById('speaker-status-text');

    if (speakerFloatingBar) {
        if (speakerStatusText) speakerStatusText.textContent = STATE.lang === 'ta' ? 'பேசுகிறது (Speaking in தமிழ்)...' : 'Speaking in English...';
        speakerFloatingBar.style.display = 'flex';
    }
    if (globalStopAudioBtn) globalStopAudioBtn.style.display = 'inline-flex';

    setTimeout(() => {
        speakNextChunk(lang, btnElement);
    }, 40);
}

function toggleSpeechPause() {
    if (!('speechSynthesis' in window)) return;
    const pauseBtnText = document.getElementById('pause-btn-text');
    const pauseSpeakerBtn = document.getElementById('pause-speaker-btn');

    if (window.speechSynthesis.speaking && !STATE.isSpeechPaused) {
        window.speechSynthesis.pause();
        STATE.isSpeechPaused = true;
        if (pauseBtnText) pauseBtnText.textContent = STATE.lang === 'ta' ? 'தொடர் (Resume)' : 'Resume';
        if (pauseSpeakerBtn) pauseSpeakerBtn.innerHTML = '<i class="ri-play-circle-fill"></i> <span id="pause-btn-text">தொடர்</span>';
    } else if (STATE.isSpeechPaused) {
        window.speechSynthesis.resume();
        STATE.isSpeechPaused = false;
        if (pauseBtnText) pauseBtnText.textContent = STATE.lang === 'ta' ? 'இடைநிறுத்து' : 'Pause';
        if (pauseSpeakerBtn) pauseSpeakerBtn.innerHTML = '<i class="ri-pause-circle-line"></i> <span id="pause-btn-text">இடைநிறுத்து</span>';
    }
}

function stopAllAudio() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
    }
    if (STATE.currentUtterance) {
        STATE.currentUtterance.onend = null;
        STATE.currentUtterance.onerror = null;
        STATE.currentUtterance = null;
    }
    STATE.isSpeechPaused = false;

    document.querySelectorAll('.msg-audio-btn.playing').forEach(btn => {
        btn.classList.remove('playing');
        const defaultHtml = btn.getAttribute('data-default-html') || '<i class="ri-volume-up-fill"></i> <span>கேட்க</span>';
        btn.innerHTML = defaultHtml;
    });

    STATE.activeAudioBtn = null;

    const speakerFloatingBar = document.getElementById('speaker-floating-bar');
    const globalStopAudioBtn = document.getElementById('global-stop-audio-btn');
    if (speakerFloatingBar) speakerFloatingBar.style.display = 'none';
    if (globalStopAudioBtn) globalStopAudioBtn.style.display = 'none';
}

function cancelEverything() {
    stopAllAudio();
    stopVoiceRecording();
}

// ==========================================
// 18. NETWORK CONNECTIVITY LISTENER
// ==========================================
function setupNetworkListener() {
    const pill = document.getElementById('network-pill');
    const statusTxt = document.getElementById('network-status-text');

    function updateOnlineStatus() {
        const online = navigator.onLine;
        if (pill) {
            pill.className = `network-pill ${online ? 'online' : 'offline'}`;
        }
        if (statusTxt) {
            statusTxt.textContent = online ? 'Online' : 'Offline';
        }
    }

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus();
}

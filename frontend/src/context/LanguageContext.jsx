
import { createContext, useContext, useEffect, useState } from 'react'

const LanguageContext = createContext(null)

export const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', speech: 'en-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी', speech: 'hi-IN' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', speech: 'gu-IN' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', speech: 'mr-IN' },
]

const translations = {
  en: {
    dashboard: 'Dashboard',
    registerComplaint: 'Register Complaint',
    myComplaints: 'My Complaints',
    trackComplaint: 'Track Complaint',
    history: 'History',
    notifications: 'Notifications',
    profile: 'Profile',
    logout: 'Log out',
    citizen: 'Citizen',
    language: 'Choose language',
    newComplaint: 'Register a new complaint',
    complaintSubtitle: 'Describe the problem, add a photo and pin the exact location.',
    problem: '1. What is the problem?',
    title: 'Complaint title',
    category: 'Category',
    selectCategory: 'Select a category',
    description: 'Description',
    titlePlaceholder: 'Example: Large pothole near the bus stop',
    descriptionPlaceholder: 'Explain what happened, where it happened and how it affects people.',
    photo: 'Upload a photo of the problem',
    location: '2. Where is the problem?',
    cancel: 'Cancel',
    submit: 'Submit complaint',
    processing: 'AI is processing your complaint...',
    findingAddress: 'Finding address...',
    voiceStart: 'Speak',
    voiceStop: 'Stop speaking',
    listening: 'Listening...',
    voiceHelp: 'Tap the microphone and describe your problem in your language.',
    voiceUnsupported: 'Voice typing is not supported in this browser. Please use Chrome.',
    voiceError: 'Could not recognise your speech. Please try again.',
    formError: 'Please fix the highlighted fields and try again.',
    submitted: 'Complaint submitted successfully.',
    reviewSubmitted: 'Complaint submitted. An administrator will review it.',
    garbage: 'Garbage',
    roads: 'Roads',
    streetLight: 'Street Light',
    waterSupply: 'Water Supply',
    drainage: 'Drainage',
    traffic: 'Traffic',
    other: 'Other',
  },
  hi: {
    dashboard: 'डैशबोर्ड',
    registerComplaint: 'शिकायत दर्ज करें',
    myComplaints: 'मेरी शिकायतें',
    trackComplaint: 'शिकायत ट्रैक करें',
    history: 'इतिहास',
    notifications: 'सूचनाएं',
    profile: 'प्रोफ़ाइल',
    logout: 'लॉग आउट',
    citizen: 'नागरिक',
    language: 'भाषा चुनें',
    newComplaint: 'नई शिकायत दर्ज करें',
    complaintSubtitle: 'समस्या बताएं, फोटो जोड़ें और सही जगह चुनें।',
    problem: '1. समस्या क्या है?',
    title: 'शिकायत का शीर्षक',
    category: 'श्रेणी',
    selectCategory: 'श्रेणी चुनें',
    description: 'समस्या का विवरण',
    titlePlaceholder: 'उदाहरण: बस स्टॉप के पास सड़क में बड़ा गड्ढा',
    descriptionPlaceholder: 'बताएं कि समस्या क्या है, कहां है और लोगों को इससे क्या परेशानी हो रही है।',
    photo: 'समस्या की फोटो अपलोड करें',
    location: '2. समस्या कहां है?',
    cancel: 'रद्द करें',
    submit: 'शिकायत जमा करें',
    processing: 'AI आपकी शिकायत की जांच कर रहा है...',
    findingAddress: 'पता खोजा जा रहा है...',
    voiceStart: 'बोलकर लिखें',
    voiceStop: 'बोलना बंद करें',
    listening: 'सुन रहा है...',
    voiceHelp: 'माइक्रोफोन दबाएं और अपनी भाषा में समस्या बताएं।',
    voiceUnsupported: 'इस ब्राउज़र में बोलकर लिखने की सुविधा नहीं है। Chrome इस्तेमाल करें।',
    voiceError: 'आपकी आवाज़ समझ नहीं आई। कृपया दोबारा कोशिश करें।',
    formError: 'कृपया गलत जानकारी ठीक करके दोबारा कोशिश करें।',
    submitted: 'शिकायत सफलतापूर्वक जमा हुई।',
    reviewSubmitted: 'शिकायत जमा हुई। अधिकारी इसकी जांच करेंगे।',
    garbage: 'कचरा',
    roads: 'सड़क',
    streetLight: 'स्ट्रीट लाइट',
    waterSupply: 'पानी की आपूर्ति',
    drainage: 'नाली',
    traffic: 'यातायात',
    other: 'अन्य',
  },
  gu: {
    dashboard: 'ડેશબોર્ડ',
    registerComplaint: 'ફરિયાદ નોંધાવો',
    myComplaints: 'મારી ફરિયાદો',
    trackComplaint: 'ફરિયાદ ટ્રેક કરો',
    history: 'ઇતિહાસ',
    notifications: 'સૂચનાઓ',
    profile: 'પ્રોફાઇલ',
    logout: 'લૉગ આઉટ',
    citizen: 'નાગરિક',
    language: 'ભાષા પસંદ કરો',
    newComplaint: 'નવી ફરિયાદ નોંધાવો',
    complaintSubtitle: 'સમસ્યા જણાવો, ફોટો ઉમેરો અને સાચું સ્થાન પસંદ કરો.',
    problem: '1. સમસ્યા શું છે?',
    title: 'ફરિયાદનું શીર્ષક',
    category: 'શ્રેણી',
    selectCategory: 'શ્રેણી પસંદ કરો',
    description: 'સમસ્યાની વિગત',
    titlePlaceholder: 'ઉદાહરણ: બસ સ્ટોપ પાસે રસ્તામાં મોટો ખાડો',
    descriptionPlaceholder: 'સમસ્યા શું છે, ક્યાં છે અને લોકોને કેવી તકલીફ થાય છે તે જણાવો.',
    photo: 'સમસ્યાનો ફોટો અપલોડ કરો',
    location: '2. સમસ્યા ક્યાં છે?',
    cancel: 'રદ કરો',
    submit: 'ફરિયાદ સબમિટ કરો',
    processing: 'AI તમારી ફરિયાદ તપાસી રહ્યું છે...',
    findingAddress: 'સરનામું શોધી રહ્યું છે...',
    voiceStart: 'બોલીને લખો',
    voiceStop: 'બોલવાનું બંધ કરો',
    listening: 'સાંભળી રહ્યું છે...',
    voiceHelp: 'માઇક્રોફોન દબાવો અને તમારી ભાષામાં સમસ્યા જણાવો.',
    voiceUnsupported: 'આ બ્રાઉઝરમાં અવાજથી લખવાની સુવિધા નથી. Chrome વાપરો.',
    voiceError: 'તમારો અવાજ સમજી શકાયો નથી. ફરી પ્રયાસ કરો.',
    formError: 'કૃપા કરીને ખોટી માહિતી સુધારીને ફરી પ્રયાસ કરો.',
    submitted: 'ફરિયાદ સફળતાપૂર્વક સબમિટ થઈ.',
    reviewSubmitted: 'ફરિયાદ સબમિટ થઈ. અધિકારી તેની તપાસ કરશે.',
    garbage: 'કચરો',
    roads: 'રસ્તા',
    streetLight: 'સ્ટ્રીટ લાઇટ',
    waterSupply: 'પાણી પુરવઠો',
    drainage: 'ગટર',
    traffic: 'ટ્રાફિક',
    other: 'અન્ય',
  },
  mr: {
    dashboard: 'डॅशबोर्ड',
    registerComplaint: 'तक्रार नोंदवा',
    myComplaints: 'माझ्या तक्रारी',
    trackComplaint: 'तक्रार ट्रॅक करा',
    history: 'इतिहास',
    notifications: 'सूचना',
    profile: 'प्रोफाइल',
    logout: 'लॉग आउट',
    citizen: 'नागरिक',
    language: 'भाषा निवडा',
    newComplaint: 'नवीन तक्रार नोंदवा',
    complaintSubtitle: 'समस्या सांगा, फोटो जोडा आणि अचूक ठिकाण निवडा.',
    problem: '1. समस्या काय आहे?',
    title: 'तक्रारीचे शीर्षक',
    category: 'विभाग',
    selectCategory: 'विभाग निवडा',
    description: 'समस्येचे वर्णन',
    titlePlaceholder: 'उदाहरण: बस थांब्याजवळ रस्त्यावर मोठा खड्डा',
    descriptionPlaceholder: 'समस्या काय आहे, कुठे आहे आणि लोकांना काय त्रास होतो ते सांगा.',
    photo: 'समस्येचा फोटो अपलोड करा',
    location: '2. समस्या कुठे आहे?',
    cancel: 'रद्द करा',
    submit: 'तक्रार सबमिट करा',
    processing: 'AI तुमच्या तक्रारीची तपासणी करत आहे...',
    findingAddress: 'पत्ता शोधत आहे...',
    voiceStart: 'बोलून लिहा',
    voiceStop: 'बोलणे थांबवा',
    listening: 'ऐकत आहे...',
    voiceHelp: 'मायक्रोफोन दाबा आणि तुमची समस्या तुमच्या भाषेत सांगा.',
    voiceUnsupported: 'या ब्राउझरमध्ये बोलून लिहिण्याची सुविधा नाही. Chrome वापरा.',
    voiceError: 'तुमचा आवाज समजू शकला नाही. पुन्हा प्रयत्न करा.',
    formError: 'कृपया चुकीची माहिती दुरुस्त करून पुन्हा प्रयत्न करा.',
    submitted: 'तक्रार यशस्वीपणे सबमिट झाली.',
    reviewSubmitted: 'तक्रार सबमिट झाली. अधिकारी तिची तपासणी करतील.',
    garbage: 'कचरा',
    roads: 'रस्ते',
    streetLight: 'पथदिवे',
    waterSupply: 'पाणीपुरवठा',
    drainage: 'गटार',
    traffic: 'वाहतूक',
    other: 'इतर',
  },
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('civicconnect_language') || 'en'
  })

  useEffect(() => {
    localStorage.setItem('civicconnect_language', language)
    document.documentElement.lang = language
  }, [language])

  const t = (key) => translations[language]?.[key] || translations.en[key] || key

  const speechLanguage =
    LANGUAGES.find((item) => item.code === language)?.speech || 'en-IN'

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, speechLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider')
  }

  return context
}

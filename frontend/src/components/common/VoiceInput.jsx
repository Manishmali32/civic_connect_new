
import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext.jsx'

export default function VoiceInput({ value, onChange }) {
  const { t, speechLanguage } = useLanguage()
  const [listening, setListening] = useState(false)
  const [unsupported, setUnsupported] = useState(false)
  const recognitionRef = useRef(null)
  const valueRef = useRef(value)

  useEffect(() => {
    valueRef.current = value
  }, [value])

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
    }
  }, [])

  function toggleListening() {
    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setUnsupported(true)
      return
    }

    setUnsupported(false)

    const recognition = new SpeechRecognition()
    recognition.lang = speechLanguage
    recognition.continuous = true
    recognition.interimResults = true

    let finalTranscript = ''

    recognition.onresult = (event) => {
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0].transcript

        if (event.results[i].isFinal) {
          finalTranscript += `${transcript} `
        } else {
          interimTranscript += transcript
        }
      }

      const previous = valueRef.current?.trim()
      const combined = [previous, finalTranscript.trim(), interimTranscript.trim()]
        .filter(Boolean)
        .join(' ')

      onChange(combined)
    }

    recognition.onerror = () => {
      setListening(false)
    }

    recognition.onend = () => {
      setListening(false)
    }

    recognitionRef.current = recognition
    recognition.start()
    setListening(true)
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={toggleListening}
        className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
          listening
            ? 'border-rose-200 bg-rose-50 text-rose-700'
            : 'border-blue-200 bg-blue-50 text-brand-700 hover:bg-blue-100'
        }`}
      >
        {listening ? (
          <MicOff className="h-4 w-4" />
        ) : (
          <Mic className="h-4 w-4" />
        )}
        {listening ? t('voiceStop') : t('voiceStart')}
        {listening && (
          <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
        )}
      </button>

      <p className="mt-1.5 text-xs text-slate-500">
        {unsupported ? t('voiceUnsupported') : listening ? t('listening') : t('voiceHelp')}
      </p>
    </div>
  )
}

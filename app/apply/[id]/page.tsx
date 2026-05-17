'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Position, Question, getPositions } from '@/lib/data'

export default function ApplyPage() {
  const params = useParams()
  const router = useRouter()
  const positionId = params.id as string
  
  const [position, setPosition] = useState<Position | null>(null)
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [refCode, setRefCode] = useState('')
  const [formData, setFormData] = useState<Record<string, string | string[]>>({})

  useEffect(() => {
    const positions = getPositions()
    const found = positions.find(p => p.id === parseInt(positionId))
    setPosition(found || null)
    setLoading(false)
  }, [positionId])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  if (!position) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">ไม่พบตำแหน่งที่ต้องการ</h1>
          <Link href="/" className="text-primary hover:underline">กลับหน้าหลัก</Link>
        </div>
      </div>
    )
  }

  if (position.status === 'ปิดรับ') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">ตำแหน่งนี้ปิดรับสมัครแล้ว</h1>
          <Link href="/" className="text-primary hover:underline">กลับหน้าหลัก</Link>
        </div>
      </div>
    )
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    position.questions.forEach(q => {
      if (q.required) {
        const val = formData[q.id]
        if (!val || (Array.isArray(val) && val.length === 0) || (typeof val === 'string' && !val.trim())) {
          newErrors[q.id] = 'กรุณากรอกข้อมูลนี้'
        }
      }
    })
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    const code = 'REF' + Math.random().toString(36).substring(2, 8).toUpperCase()
    setRefCode(code)
    
    const existingApps = JSON.parse(localStorage.getItem('applications') || '[]')
    const newApp = {
      id: code,
      position: position.title,
      positionId: positionId,
      answers: formData,
      status: 'รอตรวจสอบ',
      createdAt: new Date().toISOString()
    }
    localStorage.setItem('applications', JSON.stringify([...existingApps, newApp]))
    setSubmitted(true)
  }

  const handleTextChange = (id: string, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }))
    if (errors[id]) {
      setErrors(prev => {
        const copy = { ...prev }
        delete copy[id]
        return copy
      })
    }
  }

  const handleCheckboxChange = (id: string, option: string) => {
    console.log("[v0] handleCheckboxChange called", { id, option })
    setFormData(prev => {
      console.log("[v0] prev formData", prev)
      const current = (prev[id] as string[]) || []
      console.log("[v0] current", current)
      const updated = current.includes(option)
        ? current.filter(o => o !== option)
        : [...current, option]
      console.log("[v0] updated", updated)
      return { ...prev, [id]: updated }
    })
    if (errors[id]) {
      setErrors(prev => {
        const copy = { ...prev }
        delete copy[id]
        return copy
      })
    }
  }

  const renderQuestion = (q: Question) => {
    switch (q.type) {
      case 'text':
        return (
          <div key={q.id} className="transform transition-all duration-200">
            <label className="block text-sm font-medium mb-1 text-primary">
              {q.label} {q.required && <span className="text-destructive">*</span>}
            </label>
            <input
              type="text"
              value={(formData[q.id] as string) || ''}
              onChange={e => handleTextChange(q.id, e.target.value)}
              className="w-full border-b border-border bg-transparent py-2 focus:outline-none focus:border-primary transition-colors duration-200"
              placeholder={q.label}
            />
            {q.hint && <p className="text-xs text-accent mt-1">{q.hint}</p>}
            {errors[q.id] && <p className="text-destructive text-sm mt-1 animate-fade-in">{errors[q.id]}</p>}
          </div>
        )
      case 'textarea':
        return (
          <div key={q.id} className="transform transition-all duration-200">
            <label className="block text-sm font-medium mb-1 text-primary">
              {q.label} {q.required && <span className="text-destructive">*</span>}
            </label>
            <textarea
              value={(formData[q.id] as string) || ''}
              onChange={e => handleTextChange(q.id, e.target.value)}
              className="w-full border border-border rounded-lg px-4 py-3 bg-background resize-none h-32 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
              placeholder={q.label}
            />
            {q.hint && <p className="text-xs text-accent mt-1">{q.hint}</p>}
            {errors[q.id] && <p className="text-destructive text-sm mt-1 animate-fade-in">{errors[q.id]}</p>}
          </div>
        )
      case 'checkbox':
        return (
          <div key={q.id} className="transform transition-all duration-200">
            <p className="text-sm font-medium mb-2 text-primary">
              {q.label} {q.required && <span className="text-destructive">*</span>}
            </p>
            <div className="space-y-2">
              {q.options?.map(option => {
                const isChecked = ((formData[q.id] as string[]) || []).includes(option)
                return (
                  <div 
                    key={option}
                    onClick={() => handleCheckboxChange(q.id, option)}
                    className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all duration-200 select-none ${
                      isChecked 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:bg-muted/50'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                      isChecked ? 'border-primary bg-primary' : 'border-muted-foreground'
                    }`}>
                      {isChecked && (
                        <svg className="w-3 h-3 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className="text-foreground">{option}</span>
                  </div>
                )
              })}
            </div>
            {errors[q.id] && <p className="text-destructive text-sm mt-1 animate-fade-in">{errors[q.id]}</p>}
          </div>
        )
      default:
        return null
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <header className="bg-card border-b border-border">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">HR</span>
              </div>
              <div>
                <h1 className="font-semibold text-foreground">บริษัท ตัวอย่าง จำกัด</h1>
                <p className="text-xs text-muted-foreground">ระบบรับสมัครพนักงาน</p>
              </div>
            </Link>
          </div>
        </header>
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-scale-in">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-4">ส่งใบสมัครเรียบร้อยแล้ว</h2>
          <p className="text-muted-foreground mb-6">
            รหัสอ้างอิงของคุณคือ <span className="font-mono font-bold text-primary">{refCode}</span>
          </p>
          <p className="text-sm text-muted-foreground mb-8">
            กรุณาเก็บรหัสนี้ไว้เพื่อตรวจสอบสถานะใบสมัคร
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg transition-transform duration-200 hover:scale-105">
              กลับหน้าหลัก
            </Link>
            <Link href="/status" className="border border-border px-6 py-2 rounded-lg transition-transform duration-200 hover:scale-105">
              ตรวจสอบสถานะ
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">HR</span>
            </div>
            <div>
              <h1 className="font-semibold text-foreground">บริษัท ตัวอย่าง จำกัด</h1>
              <p className="text-xs text-muted-foreground">ระบบรับสมัครพนักงาน</p>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-4">
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">หน้าแรก</Link>
            <Link href="/status" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">ตรวจสอบสถานะ</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
          <div className="bg-muted/30 px-6 py-4 border-b border-border">
            <p className="text-sm text-muted-foreground mb-4">คุณสมบัติ</p>
            <ul className="space-y-1">
              {position.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="text-accent">*</span>
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              {position.questions.map(q => renderQuestion(q))}
            </div>

            <button
              type="submit"
              className="w-full bg-accent text-accent-foreground py-3 rounded-lg mt-8 font-medium transition-all duration-200 hover:opacity-90 hover:scale-[1.01] active:scale-[0.99]"
            >
              ส่งใบสมัคร
            </button>

            <p className="text-xs text-muted-foreground text-center mt-4">
              เมื่อส่งใบสมัครแล้ว คุณสามารถตรวจสอบสถานะได้ที่หน้า{' '}
              <Link href="/status" className="text-primary hover:underline">ตรวจสอบสถานะ</Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  )
}

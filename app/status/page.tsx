'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function StatusPage() {
  const [refCode, setRefCode] = useState('')
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const checkStatus = () => {
    setError('')
    setResult(null)

    if (!refCode.trim()) {
      setError('กรุณากรอกรหัสอ้างอิง')
      return
    }

    setLoading(true)

    setTimeout(() => {
      const apps = JSON.parse(localStorage.getItem('applications') || '[]')
      const found = apps.find((app: any) => app.id === refCode.toUpperCase())

      if (found) {
        setResult(found)
      } else {
        setError('ไม่พบข้อมูลใบสมัคร กรุณาตรวจสอบรหัสอ้างอิงอีกครั้ง')
      }

      setLoading(false)
    }, 500)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'รอตรวจสอบ': return 'bg-yellow-100 text-yellow-700'
      case 'ผ่านการคัดเลือก': return 'bg-green-100 text-green-700'
      case 'ไม่ผ่านการคัดเลือก': return 'bg-red-100 text-red-700'
      default: return 'bg-muted text-muted-foreground'
    }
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
          <nav className="flex items-center gap-4">
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary">หน้าแรก</Link>
            <Link href="/status" className="text-sm text-primary font-medium">ตรวจสอบสถานะ</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">ตรวจสอบสถานะใบสมัคร</h2>
          <p className="text-muted-foreground">กรอกรหัสอ้างอิงที่ได้รับหลังจากส่งใบสมัคร</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">รหัสอ้างอิง</label>
            <input
              type="text"
              value={refCode}
              onChange={e => setRefCode(e.target.value.toUpperCase())}
              className="w-full border border-border rounded-lg px-4 py-3 bg-background font-mono text-center text-lg"
              placeholder="REF XXXXXX"
            />
          </div>

          <button
            onClick={checkStatus}
            disabled={loading}
            className="w-full bg-accent text-accent-foreground py-3 rounded-lg font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? 'กำลังตรวจสอบ...' : 'ตรวจสอบสถานะ'}
          </button>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm text-center">{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-6 space-y-4">
              <div className="border-t border-border pt-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-muted-foreground">สถานะ:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(result.status)}`}>
                    {result.status}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">รหัสอ้างอิง:</span>
                    <span className="font-mono">{result.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">ตำแหน่ง:</span>
                    <span>{result.position}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">ชื่อผู้สมัคร:</span>
                    <span>{result.fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">วันที่สมัคร:</span>
                    <span>{new Date(result.createdAt).toLocaleDateString('th-TH')}</span>
                  </div>
                </div>
              </div>

              {result.status === 'รอตรวจสอบ' && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground text-center">
                    ใบสมัครของคุณอยู่ระหว่างการตรวจสอบ กรุณารอผลการพิจารณา
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

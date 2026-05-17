'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Position, getPositions } from '@/lib/data'

export default function HomePage() {
  const [positions, setPositions] = useState<Position[]>([])

  useEffect(() => {
    setPositions(getPositions())
  }, [])

  return (
    <div className="min-h-screen">
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">HR</span>
            </div>
            <div>
              <h1 className="font-semibold text-foreground">บริษัท ตัวอย่าง จำกัด</h1>
              <p className="text-xs text-muted-foreground">ระบบรับสมัครพนักงาน</p>
            </div>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/" className="text-sm text-foreground hover:text-primary">หน้าแรก</Link>
            <Link href="/status" className="text-sm text-muted-foreground hover:text-primary">ตรวจสอบสถานะ</Link>
            <Link href="/admin/login" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm">
              Staff Login
            </Link>
          </nav>
        </div>
      </header>

      <section className="bg-primary py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-4xl font-bold text-primary-foreground mb-4">
            ยินดีต้อนรับสู่ระบบรับสมัครพนักงาน
          </h2>
          <h3 className="text-xl md:text-2xl font-semibold text-accent mb-4">
            บริษัท ตัวอย่าง จำกัด
          </h3>
          <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            ร่วมสัมผัสประสบการณ์การทำงานที่สมบูรณ์แบบที่สุด มาร่วมเป็นส่วนหนึ่งของครอบครัวเรา
          </p>
          <Link 
            href="/status" 
            className="inline-block bg-accent text-accent-foreground px-8 py-3 rounded-lg font-medium hover:opacity-90 transition"
          >
            ตรวจสอบสถานะใบสมัคร / ยืนยันสิทธิ์
          </Link>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-1 h-6 bg-primary rounded"></div>
              <h3 className="text-xl font-semibold">ประกาศล่าสุด</h3>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <span className="inline-block bg-accent/20 text-accent-foreground text-xs px-2 py-1 rounded mb-2">
                17/5/2569
              </span>
              <h4 className="font-medium mb-2">เปิดรับสมัครพนักงานใหม่ประจำปี 2569</h4>
              <p className="text-sm text-muted-foreground">
                บริษัทเปิดรับสมัครพนักงานหลายตำแหน่ง สนใจสามารถกรอกใบสมัครได้ที่หน้าเว็บไซต์
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-1 h-6 bg-accent rounded"></div>
                <h3 className="text-xl font-semibold">ตำแหน่งที่เปิดรับสมัคร</h3>
              </div>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                {positions.filter(p => p.status === 'เปิดรับ').length} ตำแหน่งว่าง
              </span>
            </div>
            <div className="space-y-4">
              {positions.map(pos => (
                <div key={pos.id} className="bg-card border border-border rounded-lg overflow-hidden">
                  {pos.image && (
                    <img src={pos.image} alt="" className="w-full h-32 object-cover" />
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{pos.title}</h4>
                        <p className="text-sm text-muted-foreground">{pos.department}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded ${
                        pos.status === 'เปิดรับ' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {pos.status}
                      </span>
                    </div>
                    <ul className="text-sm text-muted-foreground mb-4 space-y-1">
                      {pos.requirements.slice(0, 2).map((req, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-primary mt-1">*</span>
                          {req}
                        </li>
                      ))}
                    </ul>
                    {pos.status === 'เปิดรับ' ? (
                      <Link
                        href={`/apply/${pos.id}`}
                        className="block w-full bg-accent text-center text-accent-foreground py-2 rounded-lg text-sm font-medium hover:opacity-90 transition"
                      >
                        กรอกแบบฟอร์ม
                      </Link>
                    ) : (
                      <button
                        disabled
                        className="block w-full bg-muted text-muted-foreground text-center py-2 rounded-lg text-sm cursor-not-allowed"
                      >
                        ปิดรับสมัครแล้ว
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border py-6">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>2569 บริษัท ตัวอย่าง จำกัด - ระบบรับสมัครพนักงาน</p>
        </div>
      </footer>
    </div>
  )
}

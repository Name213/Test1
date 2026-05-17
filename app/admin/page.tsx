'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Position, Question, QuestionType, getPositions, savePositions, defaultPositions } from '@/lib/data'

type Application = {
  id: string
  position: string
  positionId: string
  answers: Record<string, string | string[]>
  status: string
  createdAt: string
}

export default function AdminPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'applications' | 'positions'>('applications')
  const [applications, setApplications] = useState<Application[]>([])
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [filter, setFilter] = useState('all')

  const [positions, setPositions] = useState<Position[]>([])
  const [editingPosition, setEditingPosition] = useState<Position | null>(null)
  const [newReq, setNewReq] = useState('')
  const [showAddPosition, setShowAddPosition] = useState(false)
  const [newPosition, setNewPosition] = useState({
    title: '',
    department: '',
    status: 'เปิดรับ',
    requirements: [] as string[],
    questions: [] as Question[],
    image: ''
  })

  const [showAddQuestion, setShowAddQuestion] = useState(false)
  const [newQuestion, setNewQuestion] = useState<Partial<Question>>({
    label: '',
    type: 'text',
    options: [],
    hint: '',
    required: true
  })
  const [newOptionInput, setNewOptionInput] = useState('')

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('admin_logged_in')
    if (!isLoggedIn) {
      router.push('/admin/login')
      return
    }

    const apps = JSON.parse(localStorage.getItem('applications') || '[]')
    setApplications(apps)
    setPositions(getPositions())
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('admin_logged_in')
    router.push('/admin/login')
  }

  const updateStatus = (id: string, newStatus: string) => {
    const updated = applications.map(app => 
      app.id === id ? { ...app, status: newStatus } : app
    )
    setApplications(updated)
    localStorage.setItem('applications', JSON.stringify(updated))
    
    if (selectedApp && selectedApp.id === id) {
      setSelectedApp({ ...selectedApp, status: newStatus })
    }
  }

  const deleteApplication = (id: string) => {
    if (!confirm('ต้องการลบใบสมัครนี้หรือไม่?')) return
    
    const updated = applications.filter(app => app.id !== id)
    setApplications(updated)
    localStorage.setItem('applications', JSON.stringify(updated))
    
    if (selectedApp && selectedApp.id === id) {
      setSelectedApp(null)
    }
  }

  const filteredApps = applications.filter(app => {
    if (filter === 'all') return true
    return app.status === filter
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'รอตรวจสอบ': return 'bg-yellow-100 text-yellow-700'
      case 'ผ่านการคัดเลือก': return 'bg-green-100 text-green-700'
      case 'ไม่ผ่านการคัดเลือก': return 'bg-red-100 text-red-700'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  const updatePosition = (pos: Position) => {
    const updated = positions.map(p => p.id === pos.id ? pos : p)
    setPositions(updated)
    savePositions(updated)
    setEditingPosition(pos)
  }

  const deletePosition = (id: number) => {
    if (!confirm('ต้องการลบตำแหน่งนี้หรือไม่?')) return
    const updated = positions.filter(p => p.id !== id)
    setPositions(updated)
    savePositions(updated)
    setEditingPosition(null)
  }

  const addRequirement = () => {
    if (!newReq.trim() || !editingPosition) return
    const updated = { ...editingPosition, requirements: [...editingPosition.requirements, newReq.trim()] }
    updatePosition(updated)
    setNewReq('')
  }

  const removeRequirement = (index: number) => {
    if (!editingPosition) return
    const updated = { ...editingPosition, requirements: editingPosition.requirements.filter((_, i) => i !== index) }
    updatePosition(updated)
  }

  const addQuestionToPosition = () => {
    if (!newQuestion.label?.trim() || !editingPosition) return
    
    const q: Question = {
      id: 'q_' + Date.now(),
      label: newQuestion.label.trim(),
      type: newQuestion.type || 'text',
      options: newQuestion.type === 'checkbox' ? newQuestion.options : undefined,
      hint: newQuestion.hint?.trim() || undefined,
      required: newQuestion.required ?? true
    }
    
    const updated = { ...editingPosition, questions: [...editingPosition.questions, q] }
    updatePosition(updated)
    setNewQuestion({ label: '', type: 'text', options: [], hint: '', required: true })
    setShowAddQuestion(false)
  }

  const removeQuestion = (qId: string) => {
    if (!editingPosition) return
    const updated = { ...editingPosition, questions: editingPosition.questions.filter(q => q.id !== qId) }
    updatePosition(updated)
  }

  const togglePositionStatus = (pos: Position) => {
    const updated = { ...pos, status: pos.status === 'เปิดรับ' ? 'ปิดรับ' : 'เปิดรับ' }
    updatePosition(updated)
  }

  const handleAddPosition = () => {
    if (!newPosition.title.trim() || !newPosition.department.trim()) {
      alert('กรุณากรอกชื่อตำแหน่งและแผนก')
      return
    }
    const maxId = Math.max(...positions.map(p => p.id), 0)
    const pos: Position = {
      ...newPosition,
      id: maxId + 1
    }
    const updated = [...positions, pos]
    setPositions(updated)
    savePositions(updated)
    setShowAddPosition(false)
    setNewPosition({ title: '', department: '', status: 'เปิดรับ', requirements: [], questions: [], image: '' })
    setEditingPosition(pos)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isNew: boolean) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (ev) => {
      const base64 = ev.target?.result as string
      if (isNew) {
        setNewPosition(prev => ({ ...prev, image: base64 }))
      } else if (editingPosition) {
        const updated = { ...editingPosition, image: base64 }
        updatePosition(updated)
      }
    }
    reader.readAsDataURL(file)
  }

  const removeImage = () => {
    if (editingPosition) {
      const updated = { ...editingPosition, image: undefined }
      updatePosition(updated)
    }
  }

  const getPositionQuestions = (positionId: string) => {
    const pos = positions.find(p => p.id === parseInt(positionId))
    return pos?.questions || []
  }

  const getQuestionTypeLabel = (type: QuestionType) => {
    switch (type) {
      case 'text': return 'ข้อความสั้น'
      case 'textarea': return 'ข้อความยาว'
      case 'checkbox': return 'ตัวเลือก'
      default: return type
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <span className="font-bold text-sm">HR</span>
            </div>
            <div>
              <h1 className="font-semibold">Admin Dashboard</h1>
              <p className="text-xs opacity-80">จัดการระบบรับสมัคร</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm opacity-80 hover:opacity-100 transition-opacity">ดูหน้าเว็บ</Link>
            <button onClick={handleLogout} className="text-sm bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition-colors">
              ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex gap-2 border-b border-border">
          <button
            onClick={() => setActiveTab('applications')}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors duration-200 ${
              activeTab === 'applications'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            ใบสมัคร ({applications.length})
          </button>
          <button
            onClick={() => setActiveTab('positions')}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors duration-200 ${
              activeTab === 'positions'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            จัดการตำแหน่งงาน ({positions.length})
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 pb-8">
        {activeTab === 'applications' ? (
          <>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="md:w-1/3">
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="p-4 border-b border-border">
                    <h2 className="font-semibold">รายการใบสมัคร</h2>
                    <p className="text-sm text-muted-foreground">{applications.length} รายการ</p>
                  </div>

                  <div className="p-3 border-b border-border">
                    <select
                      value={filter}
                      onChange={e => setFilter(e.target.value)}
                      className="w-full border border-border rounded-lg px-3 py-2 bg-background text-sm"
                    >
                      <option value="all">ทั้งหมด</option>
                      <option value="รอตรวจสอบ">รอตรวจสอบ</option>
                      <option value="ผ่านการคัดเลือก">ผ่านการคัดเลือก</option>
                      <option value="ไม่ผ่านการคัดเลือก">ไม่ผ่านการคัดเลือก</option>
                    </select>
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {filteredApps.length === 0 ? (
                      <div className="p-8 text-center text-muted-foreground">
                        <p>ยังไม่มีใบสมัคร</p>
                      </div>
                    ) : (
                      filteredApps.map(app => (
                        <div
                          key={app.id}
                          onClick={() => setSelectedApp(app)}
                          className={`p-4 border-b border-border cursor-pointer transition-colors duration-200 hover:bg-muted/50 ${
                            selectedApp?.id === app.id ? 'bg-muted' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between mb-1">
                            <span className="font-medium text-sm">{String(app.answers?.username || app.id)}</span>
                            <span className={`text-xs px-2 py-0.5 rounded ${getStatusColor(app.status)}`}>
                              {app.status}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">{app.position}</p>
                          <p className="text-xs text-muted-foreground font-mono">{app.id}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="md:w-2/3">
                {selectedApp ? (
                  <div className="bg-card border border-border rounded-xl overflow-hidden">
                    <div className="p-4 border-b border-border flex items-center justify-between">
                      <div>
                        <h2 className="font-semibold">{String(selectedApp.answers?.username || selectedApp.id)}</h2>
                        <p className="text-sm text-muted-foreground">{selectedApp.position}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(selectedApp.status)}`}>
                        {selectedApp.status}
                      </span>
                    </div>

                    <div className="p-6 space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-muted-foreground">รหัสอ้างอิง</label>
                          <p className="font-mono">{selectedApp.id}</p>
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">วันที่สมัคร</label>
                          <p>{new Date(selectedApp.createdAt).toLocaleString('th-TH')}</p>
                        </div>
                      </div>

                      <div className="border-t border-border pt-4">
                        <label className="text-xs text-muted-foreground block mb-3">คำตอบจากผู้สมัคร</label>
                        <div className="space-y-3">
                          {getPositionQuestions(selectedApp.positionId).map(q => {
                            const answer = selectedApp.answers[q.id]
                            return (
                              <div key={q.id} className="bg-muted/50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1">{q.label}</p>
                                <p className="text-sm">
                                  {Array.isArray(answer) ? answer.join(', ') : answer || '-'}
                                </p>
                              </div>
                            )
                          })}
                        </div>
                      </div>

                      <div className="border-t border-border pt-4">
                        <label className="text-xs text-muted-foreground block mb-2">เปลี่ยนสถานะ</label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => updateStatus(selectedApp.id, 'รอตรวจสอบ')}
                            className={`px-4 py-2 rounded-lg text-sm border transition-colors duration-200 ${
                              selectedApp.status === 'รอตรวจสอบ'
                                ? 'bg-yellow-100 border-yellow-300 text-yellow-700'
                                : 'border-border hover:bg-muted'
                            }`}
                          >
                            รอตรวจสอบ
                          </button>
                          <button
                            onClick={() => updateStatus(selectedApp.id, 'ผ่านการคัดเลือก')}
                            className={`px-4 py-2 rounded-lg text-sm border transition-colors duration-200 ${
                              selectedApp.status === 'ผ่านการคัดเลือก'
                                ? 'bg-green-100 border-green-300 text-green-700'
                                : 'border-border hover:bg-muted'
                            }`}
                          >
                            ผ่านการคัดเลือก
                          </button>
                          <button
                            onClick={() => updateStatus(selectedApp.id, 'ไม่ผ่านการคัดเลือก')}
                            className={`px-4 py-2 rounded-lg text-sm border transition-colors duration-200 ${
                              selectedApp.status === 'ไม่ผ่านการคัดเลือก'
                                ? 'bg-red-100 border-red-300 text-red-700'
                                : 'border-border hover:bg-muted'
                            }`}
                          >
                            ไม่ผ่าน
                          </button>
                        </div>
                      </div>

                      <div className="border-t border-border pt-4">
                        <button
                          onClick={() => deleteApplication(selectedApp.id)}
                          className="text-destructive text-sm hover:underline"
                        >
                          ลบใบสมัครนี้
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-card border border-border rounded-xl p-12 text-center">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <h3 className="font-medium mb-2">เลือกใบสมัครเพื่อดูรายละเอียด</h3>
                    <p className="text-sm text-muted-foreground">คลิกที่รายการใบสมัครทางซ้ายมือ</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-sm text-muted-foreground">ใบสมัครทั้งหมด</p>
                <p className="text-2xl font-bold">{applications.length}</p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-sm text-muted-foreground">รอตรวจสอบ</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {applications.filter(a => a.status === 'รอตรวจสอบ').length}
                </p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-sm text-muted-foreground">ผ่านการคัดเลือก</p>
                <p className="text-2xl font-bold text-green-600">
                  {applications.filter(a => a.status === 'ผ่านการคัดเลือก').length}
                </p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-sm text-muted-foreground">ไม่ผ่าน</p>
                <p className="text-2xl font-bold text-red-600">
                  {applications.filter(a => a.status === 'ไม่ผ่านการคัดเลือก').length}
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col md:flex-row gap-6">
            <div className="md:w-1/3">
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold">ตำแหน่งงาน</h2>
                    <p className="text-sm text-muted-foreground">{positions.length} ตำแหน่ง</p>
                  </div>
                  <button
                    onClick={() => { setShowAddPosition(true); setEditingPosition(null) }}
                    className="bg-primary text-primary-foreground px-3 py-1 rounded text-sm transition-colors hover:opacity-90"
                  >
                    + เพิ่ม
                  </button>
                </div>

                <div className="max-h-[500px] overflow-y-auto">
                  {positions.map(pos => (
                    <div
                      key={pos.id}
                      onClick={() => { setEditingPosition(pos); setShowAddPosition(false); setShowAddQuestion(false) }}
                      className={`p-4 border-b border-border cursor-pointer transition-colors duration-200 hover:bg-muted/50 ${
                        editingPosition?.id === pos.id ? 'bg-muted' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <span className="font-medium text-sm">{pos.title}</span>
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          pos.status === 'เปิดรับ' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {pos.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{pos.department}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {pos.requirements.length} คุณสมบัติ, {pos.questions.length} คำถาม
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:w-2/3">
              {showAddPosition ? (
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="p-4 border-b border-border">
                    <h2 className="font-semibold">เพิ่มตำแหน่งใหม่</h2>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">ชื่อตำแหน่ง *</label>
                      <input
                        type="text"
                        value={newPosition.title}
                        onChange={e => setNewPosition(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full border border-border rounded-lg px-4 py-2 bg-background"
                        placeholder="เช่น นักพัฒนาเว็บไซต์"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">แผนก *</label>
                      <input
                        type="text"
                        value={newPosition.department}
                        onChange={e => setNewPosition(prev => ({ ...prev, department: e.target.value }))}
                        className="w-full border border-border rounded-lg px-4 py-2 bg-background"
                        placeholder="เช่น ฝ่ายเทคโนโลยีสารสนเทศ"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">สถานะ</label>
                      <select
                        value={newPosition.status}
                        onChange={e => setNewPosition(prev => ({ ...prev, status: e.target.value }))}
                        className="w-full border border-border rounded-lg px-4 py-2 bg-background"
                      >
                        <option value="เปิดรับ">เปิดรับ</option>
                        <option value="ปิดรับ">ปิดรับ</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">รูปภาพประกอบ</label>
                      {newPosition.image ? (
                        <div className="relative inline-block">
                          <img src={newPosition.image} alt="" className="w-32 h-20 object-cover rounded-lg border border-border" />
                          <button
                            onClick={() => setNewPosition(prev => ({ ...prev, image: '' }))}
                            className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground w-5 h-5 rounded-full text-xs"
                          >
                            x
                          </button>
                        </div>
                      ) : (
                        <label className="block w-full border border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:bg-muted/50 transition">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, true)}
                            className="hidden"
                          />
                          <span className="text-sm text-muted-foreground">คลิกเพื่ออัพโหลดรูปภาพ</span>
                        </label>
                      )}
                    </div>

                    <div className="flex gap-2 pt-4 border-t border-border">
                      <button
                        onClick={() => setShowAddPosition(false)}
                        className="px-4 py-2 border border-border rounded-lg text-sm"
                      >
                        ยกเลิก
                      </button>
                      <button
                        onClick={handleAddPosition}
                        className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm"
                      >
                        บันทึกตำแหน่ง
                      </button>
                    </div>
                  </div>
                </div>
              ) : editingPosition ? (
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="p-4 border-b border-border flex items-center justify-between">
                    <div>
                      <h2 className="font-semibold">{editingPosition.title}</h2>
                      <p className="text-sm text-muted-foreground">{editingPosition.department}</p>
                    </div>
                    <button
                      onClick={() => togglePositionStatus(editingPosition)}
                      className={`px-3 py-1 rounded text-sm transition-colors duration-200 ${
                        editingPosition.status === 'เปิดรับ'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {editingPosition.status}
                    </button>
                  </div>

                  <div className="p-6 space-y-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">รูปภาพประกอบ</label>
                      {editingPosition.image ? (
                        <div className="relative inline-block">
                          <img src={editingPosition.image} alt="" className="w-40 h-24 object-cover rounded-lg border border-border" />
                          <button
                            onClick={removeImage}
                            className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground w-6 h-6 rounded-full text-sm flex items-center justify-center"
                          >
                            x
                          </button>
                        </div>
                      ) : (
                        <label className="block w-48 border border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:bg-muted/50 transition">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, false)}
                            className="hidden"
                          />
                          <span className="text-sm text-muted-foreground">อัพโหลดรูป</span>
                        </label>
                      )}
                    </div>

                    <div className="border-t border-border pt-4">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium">คุณสมบัติ ({editingPosition.requirements.length})</label>
                      </div>
                      <div className="space-y-2 mb-3">
                        {editingPosition.requirements.map((req, i) => (
                          <div key={i} className="flex items-center gap-2 bg-muted/50 px-3 py-2 rounded transition-colors duration-200">
                            <span className="text-primary">*</span>
                            <span className="flex-1 text-sm">{req}</span>
                            <button
                              onClick={() => removeRequirement(i)}
                              className="text-destructive hover:underline text-sm"
                            >
                              ลบ
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newReq}
                          onChange={e => setNewReq(e.target.value)}
                          placeholder="เพิ่มคุณสมบัติใหม่"
                          className="flex-1 border border-border rounded-lg px-3 py-2 bg-background text-sm"
                          onKeyDown={e => e.key === 'Enter' && addRequirement()}
                        />
                        <button
                          onClick={addRequirement}
                          className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm"
                        >
                          เพิ่ม
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-border pt-6">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium">คำถามสำหรับผู้สมัคร ({editingPosition.questions.length})</label>
                        <button
                          onClick={() => setShowAddQuestion(true)}
                          className="text-primary text-sm hover:underline"
                        >
                          + เพิ่มคำถาม
                        </button>
                      </div>

                      {showAddQuestion && (
                        <div className="bg-muted/50 p-4 rounded-lg mb-4 space-y-3">
                          <div>
                            <label className="block text-xs text-muted-foreground mb-1">ข้อความคำถาม</label>
                            <input
                              type="text"
                              value={newQuestion.label || ''}
                              onChange={e => setNewQuestion(prev => ({ ...prev, label: e.target.value }))}
                              className="w-full border border-border rounded-lg px-3 py-2 bg-background text-sm"
                              placeholder="เช่น Username, อายุ, Discord"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs text-muted-foreground mb-1">ประเภท</label>
                              <select
                                value={newQuestion.type}
                                onChange={e => setNewQuestion(prev => ({ ...prev, type: e.target.value as QuestionType, options: e.target.value === 'checkbox' ? [] : undefined }))}
                                className="w-full border border-border rounded-lg px-3 py-2 bg-background text-sm"
                              >
                                <option value="text">ข้อความสั้น</option>
                                <option value="textarea">ข้อความยาว</option>
                                <option value="checkbox">ตัวเลือก (เลือกได้หลายข้อ)</option>
                              </select>
                            </div>
                            <div className="flex items-end">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={newQuestion.required}
                                  onChange={e => setNewQuestion(prev => ({ ...prev, required: e.target.checked }))}
                                  className="w-4 h-4"
                                />
                                <span className="text-sm">บังคับตอบ</span>
                              </label>
                            </div>
                          </div>
                          {newQuestion.type === 'checkbox' && (
                            <div>
                              <label className="block text-xs text-muted-foreground mb-1">ตัวเลือก</label>
                              <div className="flex flex-wrap gap-2 mb-2">
                                {newQuestion.options?.map((opt, i) => (
                                  <span key={i} className="bg-primary/10 text-primary text-xs px-2 py-1 rounded flex items-center gap-1">
                                    {opt}
                                    <button onClick={() => setNewQuestion(prev => ({ ...prev, options: prev.options?.filter((_, idx) => idx !== i) }))} className="ml-1 text-destructive">x</button>
                                  </span>
                                ))}
                              </div>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={newOptionInput}
                                  onChange={e => setNewOptionInput(e.target.value)}
                                  className="flex-1 border border-border rounded-lg px-3 py-1 bg-background text-sm"
                                  placeholder="เพิ่มตัวเลือก"
                                  onKeyDown={e => {
                                    if (e.key === 'Enter' && newOptionInput.trim()) {
                                      setNewQuestion(prev => ({ ...prev, options: [...(prev.options || []), newOptionInput.trim()] }))
                                      setNewOptionInput('')
                                    }
                                  }}
                                />
                                <button
                                  onClick={() => {
                                    if (newOptionInput.trim()) {
                                      setNewQuestion(prev => ({ ...prev, options: [...(prev.options || []), newOptionInput.trim()] }))
                                      setNewOptionInput('')
                                    }
                                  }}
                                  className="bg-muted px-3 py-1 rounded text-sm"
                                >
                                  เพิ่ม
                                </button>
                              </div>
                            </div>
                          )}
                          <div>
                            <label className="block text-xs text-muted-foreground mb-1">คำอธิบาย (ไม่บังคับ)</label>
                            <input
                              type="text"
                              value={newQuestion.hint || ''}
                              onChange={e => setNewQuestion(prev => ({ ...prev, hint: e.target.value }))}
                              className="w-full border border-border rounded-lg px-3 py-2 bg-background text-sm"
                              placeholder="คำอธิบายเพิ่มเติม"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => { setShowAddQuestion(false); setNewQuestion({ label: '', type: 'text', options: [], hint: '', required: true }) }}
                              className="px-3 py-1 border border-border rounded text-sm"
                            >
                              ยกเลิก
                            </button>
                            <button
                              onClick={addQuestionToPosition}
                              className="bg-primary text-primary-foreground px-3 py-1 rounded text-sm"
                            >
                              บันทึกคำถาม
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        {editingPosition.questions.map((q, i) => (
                          <div key={q.id} className="flex items-start gap-2 bg-muted/50 px-3 py-2 rounded transition-colors duration-200">
                            <span className="text-accent font-medium">{i + 1}.</span>
                            <div className="flex-1">
                              <p className="text-sm">{q.label}</p>
                              <p className="text-xs text-muted-foreground">
                                {getQuestionTypeLabel(q.type)}
                                {q.required && ' (บังคับ)'}
                                {q.options && q.options.length > 0 && ` - ${q.options.join(', ')}`}
                              </p>
                            </div>
                            <button
                              onClick={() => removeQuestion(q.id)}
                              className="text-destructive hover:underline text-sm"
                            >
                              ลบ
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-border pt-4">
                      <button
                        onClick={() => deletePosition(editingPosition.id)}
                        className="text-destructive text-sm hover:underline"
                      >
                        ลบตำแหน่งนี้
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-card border border-border rounded-xl p-12 text-center">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <h3 className="font-medium mb-2">เลือกตำแหน่งเพื่อจัดการ</h3>
                  <p className="text-sm text-muted-foreground">คลิกที่รายการตำแหน่งทางซ้ายมือ หรือเพิ่มตำแหน่งใหม่</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

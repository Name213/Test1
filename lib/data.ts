export type QuestionType = 'text' | 'textarea' | 'checkbox'

export type Question = {
  id: string
  label: string
  type: QuestionType
  options?: string[]
  hint?: string
  required: boolean
}

export type Position = {
  id: number
  title: string
  department: string
  status: string
  requirements: string[]
  questions: Question[]
  image?: string
}

export const defaultPositions: Position[] = [
  {
    id: 1,
    title: 'นักพัฒนาเว็บไซต์ Frontend',
    department: 'ฝ่ายเทคโนโลยีสารสนเทศ',
    status: 'เปิดรับ',
    requirements: [
      'มีความรู้พื้นฐานเกี่ยวกับระบบใน Roblox Studio',
      'สามารถเขียน Lua Script เบื้องต้นได้',
      'สามารถแก้ไขและปรับปรุงระบบเครื่องบินได้',
      'มีความรับผิดชอบในการดูแลระบบของคุณ',
      'สามารถทำ UI, Script, Model ได้อย่างมีคุณภาพ',
      'มีความเข้าใจระบบ Roleplay และการทำงานเป็นทีม',
      'สามารถที่จะระบบลูกเรือของเครื่องบินในเกมได้',
      'พร้อมช่วยเหลือกันกับทีมอื่น เช่น Flight, Ground, ATC',
      'หากเชี่ยวชาญหรือมีความสามารถอย่างมากในด้าน Roblox Studio จะพิจารณาเป็นพิเศษ สามารถเปิด Ticket เพื่อสอบถามได้'
    ],
    questions: [
      {
        id: 'username',
        label: 'Username',
        type: 'text',
        hint: 'Username นี้ใช้สำหรับค้นแยกข้อมูลผู้สมัคร และใช้เข้าสู่ขั้นตอนตรวจสอบสถานะ',
        required: true
      },
      {
        id: 'age',
        label: 'อายุ',
        type: 'text',
        required: true
      },
      {
        id: 'intro',
        label: 'แนะนำตัวเอง (เขียนอย่างน้อย 3 บรรทัด)',
        type: 'textarea',
        required: true
      },
      {
        id: 'skills',
        label: 'คุณถนัดด้านไหน สคริป,โมเดล,Ui',
        type: 'checkbox',
        options: ['สคริป', 'โมเดล', 'Ui'],
        required: true
      },
      {
        id: 'discord',
        label: 'Discord Username',
        type: 'text',
        hint: 'Username นี้ใช้สำหรับค้นแยกข้อมูลผู้สมัคร และใช้เข้าสู่ขั้นตอนตรวจสอบสถานะ',
        required: true
      }
    ]
  },
  {
    id: 2,
    title: 'พนักงานบริการลูกค้า',
    department: 'ฝ่ายบริการ',
    status: 'เปิดรับ',
    requirements: [
      'มีทักษะการสื่อสารที่ดี',
      'พร้อมเรียนรู้สิ่งใหม่',
      'มีความอดทนและใจเย็น',
      'สามารถทำงานเป็นกะได้'
    ],
    questions: [
      {
        id: 'username',
        label: 'Username',
        type: 'text',
        hint: 'Username สำหรับยืนยันตัวตน',
        required: true
      },
      {
        id: 'age',
        label: 'อายุ',
        type: 'text',
        required: true
      },
      {
        id: 'intro',
        label: 'แนะนำตัวเอง',
        type: 'textarea',
        required: true
      },
      {
        id: 'discord',
        label: 'Discord Username',
        type: 'text',
        required: true
      }
    ]
  },
  {
    id: 3,
    title: 'นักออกแบบกราฟิก',
    department: 'ฝ่ายการตลาด',
    status: 'ปิดรับ',
    requirements: [
      'มีความชำนาญในโปรแกรม Adobe',
      'มีพอร์ตโฟลิโอแสดงผลงาน',
      'มีความคิดสร้างสรรค์',
      'รับ feedback และปรับปรุงได้'
    ],
    questions: [
      {
        id: 'username',
        label: 'Username',
        type: 'text',
        required: true
      },
      {
        id: 'portfolio',
        label: 'ลิงค์พอร์ตโฟลิโอ',
        type: 'text',
        required: true
      }
    ]
  }
]

export function getPositions(): Position[] {
  if (typeof window === 'undefined') return defaultPositions
  const stored = localStorage.getItem('positions_v2')
  if (!stored) {
    localStorage.setItem('positions_v2', JSON.stringify(defaultPositions))
    return defaultPositions
  }
  return JSON.parse(stored)
}

export function savePositions(positions: Position[]) {
  localStorage.setItem('positions_v2', JSON.stringify(positions))
}

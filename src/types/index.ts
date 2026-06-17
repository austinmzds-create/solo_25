export type CoachStatus = '空闲' | '上课中' | '休息' | '请假'
export type ClassType = '私教课' | '团课'
export type EquipmentStatus = '正常' | '维护中' | '待维修' | '已报废'
export type MaintenanceType = '日常保养' | '故障维修' | '定期检查' | '零件更换'
export type CourseStatus = '未开始' | '进行中' | '已完成' | '已取消'

export interface Coach {
  id: string
  name: string
  phone: string
  specialty: string[]
  avatar: string
  status: CoachStatus
  hourlyRate: number
  totalClasses: number
}

export interface PrivateClass {
  id: string
  coachId: string
  coachName: string
  memberId: string
  memberName: string
  memberPhone: string
  classDate: string
  startTime: string
  endTime: string
  duration: number
  classType: ClassType
  status: CourseStatus
  notes: string
  createTime: string
}

export interface Equipment {
  id: string
  name: string
  brand: string
  model: string
  category: string
  location: string
  purchaseDate: string
  status: EquipmentStatus
  lastMaintenanceDate: string
  nextMaintenanceDate: string
  usageCount: number
  notes: string
}

export interface MaintenanceRecord {
  id: string
  equipmentId: string
  equipmentName: string
  type: MaintenanceType
  handler: string
  description: string
  cost: number
  startDate: string
  endDate: string
  status: '待处理' | '处理中' | '已完成'
  createTime: string
}

export interface GroupCourse {
  id: string
  name: string
  coachId: string
  coachName: string
  category: string
  difficulty: '初级' | '中级' | '高级'
  maxCapacity: number
  currentCapacity: number
  classDate: string
  startTime: string
  endTime: string
  duration: number
  classroom: string
  status: CourseStatus
  createTime: string
}

export interface DashboardStats {
  todayPrivateClasses: number
  todayGroupClasses: number
  todayMembers: number
  todayRevenue: number
  equipmentNormal: number
  equipmentMaintenance: number
  equipmentTotal: number
  weeklyClassTrend: { date: string; privateClasses: number; groupClasses: number }[]
  coachWorkload: { coachName: string; classes: number }[]
  equipmentCategory: { category: string; count: number }[]
  revenueTrend: { date: string; revenue: number }[]
}

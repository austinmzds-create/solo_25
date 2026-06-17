import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  Coach,
  PrivateClass,
  Equipment,
  MaintenanceRecord,
  GroupCourse,
  DashboardStats,
  CourseStatus,
  EquipmentStatus,
  CoachStatus
} from '../types'
import dayjs from 'dayjs'

const today = dayjs().format('YYYY-MM-DD')
const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD')

const mockCoaches: Coach[] = [
  { id: 'C001', name: '张伟强', phone: '13800138001', specialty: ['增肌', '力量训练', '康复'], avatar: '', status: '空闲', hourlyRate: 300, totalClasses: 156 },
  { id: 'C002', name: '李小美', phone: '13800138002', specialty: ['瑜伽', '普拉提', '塑形'], avatar: '', status: '上课中', hourlyRate: 280, totalClasses: 203 },
  { id: 'C003', name: '王大力', phone: '13800138003', specialty: ['搏击', '体能训练', 'HIIT'], avatar: '', status: '空闲', hourlyRate: 320, totalClasses: 178 },
  { id: 'C004', name: '陈静怡', phone: '13800138004', specialty: ['舞蹈', '有氧操', '瘦身'], avatar: '', status: '休息', hourlyRate: 260, totalClasses: 145 },
  { id: 'C005', name: '刘建国', phone: '13800138005', specialty: ['游泳', '功能性训练'], avatar: '', status: '空闲', hourlyRate: 350, totalClasses: 89 },
  { id: 'C006', name: '赵敏', phone: '13800138006', specialty: ['产后恢复', '女子塑形'], avatar: '', status: '请假', hourlyRate: 300, totalClasses: 112 },
]

const mockPrivateClasses: PrivateClass[] = [
  { id: 'PC001', coachId: 'C001', coachName: '张伟强', memberId: 'M001', memberName: '孙先生', memberPhone: '13900139001', classDate: today, startTime: '09:00', endTime: '10:00', duration: 60, classType: '私教课', status: '已完成', notes: '背部训练日', createTime: yesterday },
  { id: 'PC002', coachId: 'C002', coachName: '李小美', memberId: 'M002', memberName: '周女士', memberPhone: '13900139002', classDate: today, startTime: '10:30', endTime: '11:30', duration: 60, classType: '私教课', status: '已完成', notes: '瑜伽放松课', createTime: yesterday },
  { id: 'PC003', coachId: 'C003', coachName: '王大力', memberId: 'M003', memberName: '吴先生', memberPhone: '13900139003', classDate: today, startTime: '14:00', endTime: '15:00', duration: 60, classType: '私教课', status: '进行中', notes: '搏击训练', createTime: yesterday },
  { id: 'PC004', coachId: 'C001', coachName: '张伟强', memberId: 'M004', memberName: '郑先生', memberPhone: '13900139004', classDate: today, startTime: '16:00', endTime: '17:00', duration: 60, classType: '私教课', status: '未开始', notes: '胸肌训练', createTime: yesterday },
  { id: 'PC005', coachId: 'C002', coachName: '李小美', memberId: 'M005', memberName: '冯女士', memberPhone: '13900139005', classDate: today, startTime: '19:00', endTime: '20:00', duration: 60, classType: '私教课', status: '未开始', notes: '普拉提核心', createTime: today },
  { id: 'PC006', coachId: 'C005', coachName: '刘建国', memberId: 'M006', memberName: '陈先生', memberPhone: '13900139006', classDate: tomorrow, startTime: '08:00', endTime: '09:00', duration: 60, classType: '私教课', status: '未开始', notes: '游泳课', createTime: today },
  { id: 'PC007', coachId: 'C003', coachName: '王大力', memberId: 'M007', memberName: '褚女士', memberPhone: '13900139007', classDate: tomorrow, startTime: '15:00', endTime: '16:00', duration: 60, classType: '私教课', status: '未开始', notes: 'HIIT燃脂', createTime: today },
  { id: 'PC008', coachId: 'C001', coachName: '张伟强', memberId: 'M001', memberName: '孙先生', memberPhone: '13900139001', classDate: yesterday, startTime: '18:00', endTime: '19:00', duration: 60, classType: '私教课', status: '已完成', notes: '腿部训练', createTime: yesterday },
]

const mockEquipments: Equipment[] = [
  { id: 'E001', name: '商用跑步机', brand: 'LifeFitness', model: '95T', category: '有氧设备', location: '一楼有氧区-01', purchaseDate: '2024-03-15', status: '正常', lastMaintenanceDate: yesterday, nextMaintenanceDate: dayjs().add(15, 'day').format('YYYY-MM-DD'), usageCount: 1250, notes: '状态良好' },
  { id: 'E002', name: '商用跑步机', brand: 'LifeFitness', model: '95T', category: '有氧设备', location: '一楼有氧区-02', purchaseDate: '2024-03-15', status: '正常', lastMaintenanceDate: yesterday, nextMaintenanceDate: dayjs().add(15, 'day').format('YYYY-MM-DD'), usageCount: 1180, notes: '' },
  { id: 'E003', name: '商用跑步机', brand: 'LifeFitness', model: '95T', category: '有氧设备', location: '一楼有氧区-03', purchaseDate: '2024-03-15', status: '维护中', lastMaintenanceDate: today, nextMaintenanceDate: dayjs().add(30, 'day').format('YYYY-MM-DD'), usageCount: 980, notes: '皮带更换中' },
  { id: 'E004', name: '动感单车', brand: 'Schwinn', model: 'AC Performance', category: '有氧设备', location: '一楼单车房', purchaseDate: '2024-05-20', status: '正常', lastMaintenanceDate: dayjs().subtract(3, 'day').format('YYYY-MM-DD'), nextMaintenanceDate: dayjs().add(12, 'day').format('YYYY-MM-DD'), usageCount: 2100, notes: '' },
  { id: 'E005', name: '椭圆机', brand: 'Precor', model: 'EFX 835', category: '有氧设备', location: '一楼有氧区-04', purchaseDate: '2024-04-10', status: '正常', lastMaintenanceDate: dayjs().subtract(5, 'day').format('YYYY-MM-DD'), nextMaintenanceDate: dayjs().add(10, 'day').format('YYYY-MM-DD'), usageCount: 850, notes: '' },
  { id: 'E006', name: '史密斯架', brand: 'HammerStrength', model: 'HD Smith', category: '力量设备', location: '二楼自由力量区-01', purchaseDate: '2023-12-01', status: '正常', lastMaintenanceDate: dayjs().subtract(7, 'day').format('YYYY-MM-DD'), nextMaintenanceDate: dayjs().add(23, 'day').format('YYYY-MM-DD'), usageCount: 3500, notes: '' },
  { id: 'E007', name: '卧推架', brand: 'HammerStrength', model: 'Flat Bench', category: '力量设备', location: '二楼自由力量区-02', purchaseDate: '2023-12-01', status: '待维修', lastMaintenanceDate: dayjs().subtract(10, 'day').format('YYYY-MM-DD'), nextMaintenanceDate: dayjs().add(20, 'day').format('YYYY-MM-DD'), usageCount: 2800, notes: '座垫损坏待更换' },
  { id: 'E008', name: '龙门架', brand: 'Rogue', model: 'RML-390F', category: '力量设备', location: '二楼自由力量区-03', purchaseDate: '2024-01-15', status: '正常', lastMaintenanceDate: dayjs().subtract(2, 'day').format('YYYY-MM-DD'), nextMaintenanceDate: dayjs().add(28, 'day').format('YYYY-MM-DD'), usageCount: 1900, notes: '' },
  { id: 'E009', name: '哑铃套装(5-50kg)', brand: 'HammerStrength', model: 'Urethane', category: '自由重量', location: '二楼哑铃区', purchaseDate: '2024-02-20', status: '正常', lastMaintenanceDate: dayjs().subtract(1, 'day').format('YYYY-MM-DD'), nextMaintenanceDate: dayjs().add(29, 'day').format('YYYY-MM-DD'), usageCount: 5200, notes: '' },
  { id: 'E010', name: '划船机', brand: 'Concept2', model: 'RowErg', category: '有氧设备', location: '一楼有氧区-05', purchaseDate: '2024-06-10', status: '正常', lastMaintenanceDate: dayjs().subtract(4, 'day').format('YYYY-MM-DD'), nextMaintenanceDate: dayjs().add(11, 'day').format('YYYY-MM-DD'), usageCount: 420, notes: '' },
  { id: 'E011', name: '高位下拉', brand: 'Cybex', model: 'VR3', category: '力量设备', location: '二楼固定器械区-01', purchaseDate: '2023-11-20', status: '正常', lastMaintenanceDate: dayjs().subtract(6, 'day').format('YYYY-MM-DD'), nextMaintenanceDate: dayjs().add(24, 'day').format('YYYY-MM-DD'), usageCount: 2100, notes: '' },
  { id: 'E012', name: '腿举机', brand: 'Cybex', model: 'VR3', category: '力量设备', location: '二楼固定器械区-02', purchaseDate: '2023-11-20', status: '已报废', lastMaintenanceDate: '2025-12-01', nextMaintenanceDate: '-', usageCount: 4500, notes: '金属结构老化，已报废' },
]

const mockMaintenanceRecords: MaintenanceRecord[] = [
  { id: 'MR001', equipmentId: 'E003', equipmentName: '商用跑步机', type: '零件更换', handler: '李工', description: '更换跑步机皮带，已磨损', cost: 850, startDate: today, endDate: tomorrow, status: '处理中', createTime: today },
  { id: 'MR002', equipmentId: 'E007', equipmentName: '卧推架', type: '故障维修', handler: '张工', description: '座垫损坏，等待配件中', cost: 350, startDate: today, endDate: dayjs().add(2, 'day').format('YYYY-MM-DD'), status: '待处理', createTime: yesterday },
  { id: 'MR003', equipmentId: 'E001', equipmentName: '商用跑步机', type: '日常保养', handler: '李工', description: '日常清洁、润滑、紧固螺丝', cost: 0, startDate: yesterday, endDate: yesterday, status: '已完成', createTime: dayjs().subtract(2, 'day').format('YYYY-MM-DD') },
  { id: 'MR004', equipmentId: 'E009', equipmentName: '哑铃套装', type: '定期检查', handler: '王工', description: '全套哑铃重量校准、外观检查', cost: 120, startDate: dayjs().subtract(1, 'day').format('YYYY-MM-DD'), endDate: dayjs().subtract(1, 'day').format('YYYY-MM-DD'), status: '已完成', createTime: dayjs().subtract(3, 'day').format('YYYY-MM-DD') },
  { id: 'MR005', equipmentId: 'E006', equipmentName: '史密斯架', type: '日常保养', handler: '李工', description: '滑轨润滑、钢丝绳检查', cost: 0, startDate: dayjs().subtract(7, 'day').format('YYYY-MM-DD'), endDate: dayjs().subtract(7, 'day').format('YYYY-MM-DD'), status: '已完成', createTime: dayjs().subtract(8, 'day').format('YYYY-MM-DD') },
]

const mockGroupCourses: GroupCourse[] = [
  { id: 'GC001', name: '流瑜伽', coachId: 'C002', coachName: '李小美', category: '瑜伽', difficulty: '初级', maxCapacity: 20, currentCapacity: 18, classDate: today, startTime: '08:00', endTime: '09:00', duration: 60, classroom: '2号瑜伽室', status: '已完成', createTime: yesterday },
  { id: 'GC002', name: '动感单车', coachId: 'C003', coachName: '王大力', category: '有氧', difficulty: '中级', maxCapacity: 30, currentCapacity: 28, classDate: today, startTime: '10:00', endTime: '10:45', duration: 45, classroom: '1号单车房', status: '已完成', createTime: yesterday },
  { id: 'GC003', name: '搏击操', coachId: 'C003', coachName: '王大力', category: '搏击', difficulty: '中级', maxCapacity: 25, currentCapacity: 12, classDate: today, startTime: '15:00', endTime: '16:00', duration: 60, classroom: '3号多功能厅', status: '进行中', createTime: yesterday },
  { id: 'GC004', name: '普拉提核心', coachId: 'C002', coachName: '李小美', category: '瑜伽', difficulty: '中级', maxCapacity: 15, currentCapacity: 10, classDate: today, startTime: '17:00', endTime: '18:00', duration: 60, classroom: '2号瑜伽室', status: '未开始', createTime: today },
  { id: 'GC005', name: '热舞派对', coachId: 'C004', coachName: '陈静怡', category: '舞蹈', difficulty: '初级', maxCapacity: 30, currentCapacity: 22, classDate: today, startTime: '19:30', endTime: '20:30', duration: 60, classroom: '3号多功能厅', status: '未开始', createTime: today },
  { id: 'GC006', name: '阿斯汤加', coachId: 'C002', coachName: '李小美', category: '瑜伽', difficulty: '高级', maxCapacity: 12, currentCapacity: 5, classDate: tomorrow, startTime: '07:30', endTime: '09:00', duration: 90, classroom: '2号瑜伽室', status: '未开始', createTime: today },
  { id: 'GC007', name: 'HIIT燃脂', coachId: 'C003', coachName: '王大力', category: '有氧', difficulty: '高级', maxCapacity: 20, currentCapacity: 15, classDate: tomorrow, startTime: '18:00', endTime: '18:45', duration: 45, classroom: '3号多功能厅', status: '未开始', createTime: today },
  { id: 'GC008', name: '中国风爵士', coachId: 'C004', coachName: '陈静怡', category: '舞蹈', difficulty: '中级', maxCapacity: 25, currentCapacity: 8, classDate: dayjs().add(2, 'day').format('YYYY-MM-DD'), startTime: '20:00', endTime: '21:00', duration: 60, classroom: '3号多功能厅', status: '未开始', createTime: today },
]

export const useFitnessStore = defineStore('fitness', () => {
  const coaches = ref<Coach[]>([...mockCoaches])
  const privateClasses = ref<PrivateClass[]>([...mockPrivateClasses])
  const equipments = ref<Equipment[]>([...mockEquipments])
  const maintenanceRecords = ref<MaintenanceRecord[]>([...mockMaintenanceRecords])
  const groupCourses = ref<GroupCourse[]>([...mockGroupCourses])

  const generateId = (prefix: string, list: { id: string }[]) => {
    const nums = list
      .map((i) => parseInt(i.id.replace(prefix, '')))
      .filter((n) => !isNaN(n))
    const max = nums.length > 0 ? Math.max(...nums) : 0
    return `${prefix}${String(max + 1).padStart(3, '0')}`
  }

  const todayClasses = computed(() => {
    return privateClasses.value.filter((c) => c.classDate === today)
  })

  const todayGroupCourses = computed(() => {
    return groupCourses.value.filter((c) => c.classDate === today)
  })

  const dashboardStats = computed<DashboardStats>(() => {
    const todayPClasses = privateClasses.value.filter((c) => c.classDate === today)
    const todayGClasses = groupCourses.value.filter((c) => c.classDate === today)
    const completedPClasses = todayPClasses.filter((c) => c.status === '已完成')
    const allTodayMembers = new Set([...todayPClasses.map((c) => c.memberId), ...todayGClasses.map((c) => `G${c.id}-${c.currentCapacity}`)]).size

    let revenue = 0
    completedPClasses.forEach((c) => {
      const coach = coaches.value.find((co) => co.id === c.coachId)
      if (coach) revenue += coach.hourlyRate
    })

    const trend: { date: string; privateClasses: number; groupClasses: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
      trend.push({
        date: dayjs().subtract(i, 'day').format('MM-DD'),
        privateClasses: privateClasses.value.filter((c) => c.classDate === date).length,
        groupClasses: groupCourses.value.filter((c) => c.classDate === date).length,
      })
    }

    const revenueT: { date: string; revenue: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
      let rev = 0
      const dayPClasses = privateClasses.value.filter((c) => c.classDate === date && c.status === '已完成')
      dayPClasses.forEach((c) => {
        const coach = coaches.value.find((co) => co.id === c.coachId)
        if (coach) rev += coach.hourlyRate
      })
      revenueT.push({
        date: dayjs().subtract(i, 'day').format('MM-DD'),
        revenue: rev,
      })
    }

    const coachLoad = coaches.value
      .map((c) => ({
        coachName: c.name,
        classes: privateClasses.value.filter(
          (pc) => pc.coachId === c.id && dayjs(pc.classDate).isAfter(dayjs().subtract(7, 'day'))
        ).length,
      }))
      .sort((a, b) => b.classes - a.classes)
      .slice(0, 6)

    const equipCat: Record<string, number> = {}
    equipments.value.forEach((e) => {
      equipCat[e.category] = (equipCat[e.category] || 0) + 1
    })

    return {
      todayPrivateClasses: todayPClasses.length,
      todayGroupClasses: todayGClasses.length,
      todayMembers: allTodayMembers,
      todayRevenue: revenue,
      equipmentNormal: equipments.value.filter((e) => e.status === '正常').length,
      equipmentMaintenance: equipments.value.filter((e) => e.status === '维护中' || e.status === '待维修').length,
      equipmentTotal: equipments.value.length,
      weeklyClassTrend: trend,
      coachWorkload: coachLoad,
      equipmentCategory: Object.entries(equipCat).map(([category, count]) => ({ category, count })),
      revenueTrend: revenueT,
    }
  })

  function addPrivateClass(data: Omit<PrivateClass, 'id' | 'createTime'>) {
    const newClass: PrivateClass = {
      ...data,
      id: generateId('PC', privateClasses.value),
      createTime: dayjs().format('YYYY-MM-DD'),
    }
    privateClasses.value.unshift(newClass)
    return newClass
  }

  function updatePrivateClass(id: string, data: Partial<PrivateClass>) {
    const idx = privateClasses.value.findIndex((c) => c.id === id)
    if (idx !== -1) {
      privateClasses.value[idx] = { ...privateClasses.value[idx], ...data }
    }
  }

  function deletePrivateClass(id: string) {
    privateClasses.value = privateClasses.value.filter((c) => c.id !== id)
  }

  function changePrivateClassStatus(id: string, status: CourseStatus) {
    updatePrivateClass(id, { status })
  }

  function addEquipment(data: Omit<Equipment, 'id'>) {
    const newEq: Equipment = {
      ...data,
      id: generateId('E', equipments.value),
    }
    equipments.value.unshift(newEq)
    return newEq
  }

  function updateEquipment(id: string, data: Partial<Equipment>) {
    const idx = equipments.value.findIndex((e) => e.id === id)
    if (idx !== -1) {
      equipments.value[idx] = { ...equipments.value[idx], ...data }
    }
  }

  function changeEquipmentStatus(id: string, status: EquipmentStatus) {
    updateEquipment(id, { status })
  }

  function addMaintenanceRecord(data: Omit<MaintenanceRecord, 'id' | 'createTime'>) {
    const newRec: MaintenanceRecord = {
      ...data,
      id: generateId('MR', maintenanceRecords.value),
      createTime: dayjs().format('YYYY-MM-DD'),
    }
    maintenanceRecords.value.unshift(newRec)
    return newRec
  }

  function updateMaintenanceRecord(id: string, data: Partial<MaintenanceRecord>) {
    const idx = maintenanceRecords.value.findIndex((r) => r.id === id)
    if (idx !== -1) {
      maintenanceRecords.value[idx] = { ...maintenanceRecords.value[idx], ...data }
    }
  }

  function addGroupCourse(data: Omit<GroupCourse, 'id' | 'createTime'>) {
    const newCourse: GroupCourse = {
      ...data,
      id: generateId('GC', groupCourses.value),
      createTime: dayjs().format('YYYY-MM-DD'),
    }
    groupCourses.value.unshift(newCourse)
    return newCourse
  }

  function updateGroupCourse(id: string, data: Partial<GroupCourse>) {
    const idx = groupCourses.value.findIndex((c) => c.id === id)
    if (idx !== -1) {
      groupCourses.value[idx] = { ...groupCourses.value[idx], ...data }
    }
  }

  function changeGroupCourseStatus(id: string, status: CourseStatus) {
    updateGroupCourse(id, { status })
  }

  function changeCoachStatus(id: string, status: CoachStatus) {
    const idx = coaches.value.findIndex((c) => c.id === id)
    if (idx !== -1) {
      coaches.value[idx] = { ...coaches.value[idx], status }
    }
  }

  function joinGroupCourse(id: string) {
    const course = groupCourses.value.find((c) => c.id === id)
    if (course && course.currentCapacity < course.maxCapacity) {
      updateGroupCourse(id, { currentCapacity: course.currentCapacity + 1 })
    }
  }

  return {
    coaches,
    privateClasses,
    equipments,
    maintenanceRecords,
    groupCourses,
    todayClasses,
    todayGroupCourses,
    dashboardStats,
    addPrivateClass,
    updatePrivateClass,
    deletePrivateClass,
    changePrivateClassStatus,
    addEquipment,
    updateEquipment,
    changeEquipmentStatus,
    addMaintenanceRecord,
    updateMaintenanceRecord,
    addGroupCourse,
    updateGroupCourse,
    changeGroupCourseStatus,
    changeCoachStatus,
    joinGroupCourse,
  }
})

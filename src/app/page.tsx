'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

interface SensorData {
  temperature: number | null
  humidity: number | null
  co2: number | null
  lux: number | null
  soil_moisture: number | null
  relay_fan: boolean
  relay_pump: boolean
  relay_led: boolean
}

interface HistoryData {
  time: string
  temperature?: number
  humidity?: number
  co2?: number
  lux?: number
  soil_moisture?: number
}

const GROWTH_STAGES = [
  { name: '씨앗', description: '씨앗을 심었어요', days: '0일차' },
  { name: '발아', description: '새싹이 나왔어요', days: '3-7일차' },
  { name: '성장', description: '잎이 자라고 있어요', days: '7-20일차' },
  { name: '수확', description: '수확할 수 있어요!', days: '30일 이상' },
]

// InfluxDB 스타일 시간 옵션
const TIME_OPTIONS = [
  { label: 'Past 5m', value: 5/60 },
  { label: 'Past 15m', value: 15/60 },
  { label: 'Past 1h', value: 1 },
  { label: 'Past 3h', value: 3 },
  { label: 'Past 6h', value: 6 },
  { label: 'Past 12h', value: 12 },
  { label: 'Past 24h', value: 24 },
  { label: 'Past 2d', value: 48 },
  { label: 'Past 7d', value: 168 },
  { label: 'Past 30d', value: 720 },
]

// 차트 데이터 시리즈 설정
const DATA_SERIES = [
  { key: 'temperature', label: '온도', unit: '°C', color: '#ef4444' },
  { key: 'humidity', label: '습도', unit: '%', color: '#3b82f6' },
  { key: 'co2', label: 'CO₂', unit: 'ppm', color: '#22c55e' },
  { key: 'lux', label: '조도', unit: 'lux', color: '#f59e0b' },
  { key: 'soil_moisture', label: '토양습도', unit: '%', color: '#8b5cf6' },
]

const getDemoData = (): SensorData => ({
  temperature: 23.6,
  humidity: 33,
  co2: 764,
  lux: 193,
  soil_moisture: 93,
  relay_fan: false,
  relay_pump: false,
  relay_led: true,
})

export default function Home() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'charts'>('dashboard')
  const [data, setData] = useState<SensorData | null>(null)
  const [historyData, setHistoryData] = useState<HistoryData[]>([])
  const [lastUpdate, setLastUpdate] = useState<string>('')
  const [growthStage, setGrowthStage] = useState<number>(0)
  const [chartHours, setChartHours] = useState<number>(24)
  const [visibleSeries, setVisibleSeries] = useState<Set<string>>(new Set(['temperature', 'humidity', 'co2']))
  const [isLoading, setIsLoading] = useState<boolean>(false)

  useEffect(() => {
    // localStorage에서 성장 단계 불러오기
    const savedStage = localStorage.getItem('growthStage')
    if (savedStage) setGrowthStage(parseInt(savedStage))
    
    const fetchData = async () => {
      try {
        const response = await fetch('/api/sensors')
        if (response.ok) {
          const sensorData = await response.json()
          setData(sensorData)
        } else {
          setData(getDemoData())
        }
      } catch {
        setData(getDemoData())
      }
      setLastUpdate(new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }))
    }

    fetchData()
    const interval = setInterval(fetchData, 60000)
    return () => clearInterval(interval)
  }, [])

  // 히스토리 데이터 가져오기
  useEffect(() => {
    if (activeTab === 'charts') {
      const fetchHistory = async () => {
        setIsLoading(true)
        try {
          const response = await fetch(`/api/history?hours=${chartHours}`)
          if (response.ok) {
            const newData = await response.json()
            setHistoryData(newData)
          }
        } catch (error) {
          console.error('Failed to fetch history:', error)
        } finally {
          setIsLoading(false)
        }
      }
      fetchHistory()
    }
  }, [activeTab, chartHours])

  const toggleSeries = (key: string) => {
    setVisibleSeries(prev => {
      const newSet = new Set(prev)
      if (newSet.has(key)) {
        newSet.delete(key)
      } else {
        newSet.add(key)
      }
      return newSet
    })
  }

  const getCurrentTimeLabel = () => {
    const option = TIME_OPTIONS.find(o => o.value === chartHours)
    return option?.label || `Past ${chartHours}h`
  }

  const handleStageChange = (newStage: number) => {
    setGrowthStage(newStage)
    localStorage.setItem('growthStage', newStage.toString())
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Mini Smartfarm</h1>
                <p className="text-xs text-gray-500">실시간 모니터링 대시보드</p>
              </div>
            </div>
            
            {/* Tab Navigation */}
            <nav className="flex gap-1 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                  activeTab === 'dashboard'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                대시보드
              </button>
              <button
                onClick={() => setActiveTab('charts')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                  activeTab === 'charts'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                그래프
              </button>
            </nav>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>업데이트 {lastUpdate}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        
        {activeTab === 'dashboard' ? (
          <>
            {/* Plant Status Section */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 transition-all duration-200 hover:shadow-lg">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                {/* Image */}
                <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-50 rounded-xl overflow-hidden">
                  <Image 
                    src={`/images/stage${growthStage}.png`}
                    alt={`Smart Farm - ${GROWTH_STAGES[growthStage].name}`}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
                
                {/* Growth Info */}
                <div>
                  <div className="mb-6">
                    <p className="text-sm text-gray-500 mb-1">현재 성장 단계</p>
                    <h2 className="text-3xl font-bold text-gray-900">{GROWTH_STAGES[growthStage].name}</h2>
                    <p className="text-gray-600 mt-1">{GROWTH_STAGES[growthStage].description}</p>
                    <p className="text-sm text-green-600 font-medium mt-2">{GROWTH_STAGES[growthStage].days}</p>
                  </div>
                  
                  {/* Growth Stage Selector */}
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">성장 단계 변경</p>
                    <div className="flex gap-2">
                      {GROWTH_STAGES.map((stage, index) => (
                        <button
                          key={index}
                          onClick={() => handleStageChange(index)}
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                            growthStage === index
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {stage.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mt-6">
                    <div className="flex justify-between text-sm text-gray-500 mb-2">
                      <span>성장 진행률</span>
                      <span>{Math.round((growthStage / 3) * 100)}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500 rounded-full transition-all duration-500"
                        style={{ width: `${(growthStage / 3) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Cards Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatusCard
                title="온도"
                value={data.temperature?.toFixed(1) || '--'}
                unit="°C"
                subtitle={`습도 ${data.humidity}%`}
                icon={<ThermometerIcon />}
                status={data.temperature && data.temperature > 25 ? 'warning' : 'normal'}
              />
              <StatusCard
                title="CO₂"
                value={data.co2?.toString() || '--'}
                unit="ppm"
                subtitle={data.co2 && data.co2 > 1000 ? '환기 필요' : '정상'}
                icon={<WindIcon />}
                status={data.co2 && data.co2 > 1000 ? 'warning' : 'normal'}
              />
              <StatusCard
                title="조도"
                value={data.lux?.toString() || '--'}
                unit="lux"
                subtitle={data.lux && data.lux < 500 ? '조명 필요' : '충분'}
                icon={<SunIcon />}
                status={data.lux && data.lux < 500 ? 'warning' : 'normal'}
              />
              <StatusCard
                title="토양 습도"
                value={data.soil_moisture?.toString() || '--'}
                unit="%"
                subtitle={data.soil_moisture && data.soil_moisture < 30 ? '관수 필요' : '적정'}
                icon={<DropletIcon />}
                status={data.soil_moisture && data.soil_moisture < 30 ? 'warning' : 'normal'}
              />
            </div>

            {/* Control Panel */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 transition-all duration-200 hover:shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">장치 제어</h2>
                <span className="px-3 py-1 bg-green-50 text-green-600 text-sm font-medium rounded-full">자동 모드</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ControlCard
                  title="환기 팬"
                  description="CO₂ 농도 기반 자동 제어"
                  active={data.relay_fan}
                  icon={<FanIcon active={data.relay_fan} />}
                />
                <ControlCard
                  title="관수 펌프"
                  description="토양 습도 기반 자동 제어"
                  active={data.relay_pump}
                  icon={<PumpIcon />}
                />
                <ControlCard
                  title="보조 조명"
                  description="조도 센서 기반 자동 제어"
                  active={data.relay_led}
                  icon={<LightIcon active={data.relay_led} />}
                />
              </div>
            </div>
          </>
        ) : (
          /* Charts Tab - InfluxDB 스타일 */
          <div className="space-y-4">
            {/* Control Bar */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4">
              <div className="flex items-center justify-between flex-wrap gap-4">
                {/* Data Series Toggles */}
                <div className="flex items-center gap-2 flex-wrap">
                  {DATA_SERIES.map((series) => (
                    <button
                      key={series.key}
                      onClick={() => toggleSeries(series.key)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                        visibleSeries.has(series.key)
                          ? 'border-transparent text-white'
                          : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50'
                      }`}
                      style={visibleSeries.has(series.key) ? { backgroundColor: series.color } : {}}
                    >
                      <span className="w-3 h-3 rounded-full border-2 border-current" 
                        style={visibleSeries.has(series.key) ? { borderColor: 'white', backgroundColor: 'white' } : { borderColor: series.color }} 
                      />
                      {series.label}
                    </button>
                  ))}
                </div>

                {/* Time Range Dropdown - InfluxDB 스타일 */}
                <div className="flex items-center gap-2">
                  {isLoading && (
                    <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                  )}
                  <select
                    value={chartHours}
                    onChange={(e) => setChartHours(Number(e.target.value))}
                    className="px-4 py-2 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-gray-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    {TIME_OPTIONS.map((option) => (
                      <option key={option.label} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Unified Chart */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-gray-900">
                  센서 데이터
                  {historyData.length > 0 && (
                    <span className="ml-2 text-sm font-normal text-gray-400">
                      ({historyData.length}개 데이터 포인트)
                    </span>
                  )}
                </h3>
              </div>
              
              {visibleSeries.size === 0 ? (
                <div className="h-96 flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <svg className="w-12 h-12 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p>표시할 데이터를 선택하세요</p>
                  </div>
                </div>
              ) : historyData.length === 0 ? (
                <div className="h-96 flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    {isLoading ? (
                      <>
                        <div className="w-8 h-8 mx-auto mb-2 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                        <p>데이터 로딩 중...</p>
                      </>
                    ) : (
                      <>
                        <svg className="w-12 h-12 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        <p>해당 기간에 데이터가 없습니다</p>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={historyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis 
                        dataKey="time" 
                        tickFormatter={(t) => {
                          const date = new Date(t)
                          if (chartHours <= 1) {
                            return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
                          } else if (chartHours <= 24) {
                            return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
                          } else {
                            return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }) + ' ' + 
                                   date.toLocaleTimeString('ko-KR', { hour: '2-digit' })
                          }
                        }}
                        stroke="#9ca3af"
                        fontSize={11}
                        tick={{ fill: '#6b7280' }}
                      />
                      <YAxis 
                        stroke="#9ca3af" 
                        fontSize={11}
                        tick={{ fill: '#6b7280' }}
                        tickFormatter={(v) => v.toLocaleString()}
                      />
                      <Tooltip 
                        labelFormatter={(t) => new Date(t).toLocaleString('ko-KR')}
                        contentStyle={{ 
                          borderRadius: '8px', 
                          border: '1px solid #e5e7eb',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                        }}
                        formatter={(value: number, name: string) => {
                          const series = DATA_SERIES.find(s => s.label === name || s.key === name)
                          return [typeof value === 'number' ? value.toFixed(1) : value, series?.label || name]
                        }}
                      />
                      <Legend 
                        wrapperStyle={{ paddingTop: '20px' }}
                        formatter={(value) => {
                          const series = DATA_SERIES.find(s => s.key === value)
                          return series ? `${series.label} (${series.unit})` : value
                        }}
                      />
                      {DATA_SERIES.filter(s => visibleSeries.has(s.key)).map((series) => (
                        <Line 
                          key={series.key}
                          type="monotone" 
                          dataKey={series.key} 
                          name={series.key}
                          stroke={series.color} 
                          strokeWidth={2} 
                          dot={false}
                          connectNulls
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-400">
          <p>LoRaWAN • TTN • InfluxDB</p>
        </div>
      </div>
    </main>
  )
}

function StatusCard({ title, value, unit, subtitle, icon, status }: {
  title: string
  value: string
  unit: string
  subtitle: string
  icon: React.ReactNode
  status: 'normal' | 'warning'
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 transition-all duration-200 hover:shadow-lg hover:-translate-y-1 cursor-default">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${status === 'warning' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
          {icon}
        </div>
        <span className="text-sm text-gray-500">{title}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-semibold text-gray-900">{value}</span>
        <span className="text-sm text-gray-400">{unit}</span>
      </div>
      <p className={`text-xs mt-1 ${status === 'warning' ? 'text-amber-600' : 'text-gray-400'}`}>{subtitle}</p>
    </div>
  )
}

function ControlCard({ title, description, active, icon }: {
  title: string
  description: string
  active: boolean
  icon: React.ReactNode
}) {
  return (
    <div className={`rounded-xl border-2 p-4 transition-all duration-200 hover:shadow-lg hover:-translate-y-1 cursor-default ${active ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'}`}>
      <div className="flex items-center gap-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${active ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-medium text-gray-900 truncate">{title}</h3>
            <span className={`shrink-0 px-2 py-0.5 text-xs font-medium rounded-full ${active ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {active ? 'ON' : 'OFF'}
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-0.5 truncate">{description}</p>
        </div>
      </div>
    </div>
  )
}

// Icons
function ThermometerIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

function WindIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  )
}

function DropletIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707" />
    </svg>
  )
}

function FanIcon({ active }: { active: boolean }) {
  return (
    <svg className={`w-5 h-5 ${active ? 'animate-spin' : ''}`} style={active ? { animationDuration: '1s' } : {}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  )
}

function PumpIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
    </svg>
  )
}

function LightIcon({ active }: { active: boolean }) {
  return (
    <svg className="w-5 h-5" fill={active ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  )
}

import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const hoursParam = parseFloat(searchParams.get('hours') || '24')
  
  // 분 단위 지원 (예: 0.25 = 15분)
  const isMinutes = hoursParam < 1
  const timeValue = isMinutes ? Math.round(hoursParam * 60) : Math.round(hoursParam)
  const timeUnit = isMinutes ? 'm' : 'h'
  
  // 집계 간격 결정
  let aggregateInterval = '5m'
  if (hoursParam <= 0.25) aggregateInterval = '30s'
  else if (hoursParam <= 1) aggregateInterval = '1m'
  else if (hoursParam <= 6) aggregateInterval = '2m'
  else if (hoursParam <= 24) aggregateInterval = '5m'
  else if (hoursParam <= 168) aggregateInterval = '30m'
  else aggregateInterval = '1h'
  
  const INFLUX_URL = process.env.INFLUX_URL || 'http://localhost:8086'
  const INFLUX_TOKEN = process.env.INFLUX_TOKEN || ''
  const INFLUX_ORG = process.env.INFLUX_ORG || ''
  const INFLUX_BUCKET = process.env.INFLUX_BUCKET || 'smartfarm'
  
  // Flux query - 동적 시간 범위와 집계 간격
  // 실제 measurement: envaiq(temp,hum,co2), light(lux), soil(soil_moisture)
  const fluxQuery = `
from(bucket: "${INFLUX_BUCKET}")
  |> range(start: -${timeValue}${timeUnit})
  |> filter(fn: (r) => r["_measurement"] == "envaiq" or r["_measurement"] == "light" or r["_measurement"] == "soil")
  |> filter(fn: (r) => r["_field"] == "temperature" or r["_field"] == "humidity" or r["_field"] == "co2" or r["_field"] == "lux" or r["_field"] == "soil_moisture")
  |> aggregateWindow(every: ${aggregateInterval}, fn: mean, createEmpty: false)
  |> yield(name: "mean")
`

  try {
    const response = await fetch(`${INFLUX_URL}/api/v2/query?org=${encodeURIComponent(INFLUX_ORG)}`, {
      method: 'POST',
      headers: {
        'Authorization': `Token ${INFLUX_TOKEN}`,
        'Content-Type': 'application/vnd.flux',
        'Accept': 'application/csv',
      },
      body: fluxQuery,
    })

    if (!response.ok) {
      throw new Error(`InfluxDB error: ${response.status}`)
    }

    const csv = await response.text()
    const data = parseCSV(csv)
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching history:', error)
    // 데모 데이터 반환
    return NextResponse.json(generateDemoData(hoursParam))
  }
}

function parseCSV(csv: string) {
  const lines = csv.trim().split('\n').filter(line => line && !line.startsWith('#'))
  if (lines.length < 2) return []
  
  const headers = lines[0].split(',')
  const timeIndex = headers.indexOf('_time')
  const fieldIndex = headers.indexOf('_field')
  const valueIndex = headers.indexOf('_value')
  
  // 시간별로 데이터를 그룹화 (InfluxDB aggregateWindow가 이미 시간 정렬함)
  const dataMap = new Map<string, Record<string, number | string>>()
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',')
    const time = values[timeIndex]
    const field = values[fieldIndex]
    const value = values[valueIndex]
    
    if (!time || !field || !value) continue
    
    // 시간을 키로 사용 (aggregateWindow가 이미 정렬함)
    if (!dataMap.has(time)) {
      dataMap.set(time, { time })
    }
    
    const entry = dataMap.get(time)!
    const numValue = parseFloat(value)
    if (!isNaN(numValue)) {
      entry[field] = numValue
    }
  }
  
  return Array.from(dataMap.values()).sort((a, b) => 
    new Date(a.time as string).getTime() - new Date(b.time as string).getTime()
  )
}

function generateDemoData(hours: number) {
  const data = []
  const now = Date.now()
  
  // 시간에 따라 간격 조정
  let intervalMinutes = 5
  if (hours <= 0.25) intervalMinutes = 0.5
  else if (hours <= 1) intervalMinutes = 1
  else if (hours <= 6) intervalMinutes = 2
  else if (hours <= 24) intervalMinutes = 5
  else if (hours <= 168) intervalMinutes = 30
  else intervalMinutes = 60
  
  const interval = intervalMinutes * 60 * 1000
  const points = Math.round((hours * 60) / intervalMinutes)
  
  for (let i = points; i >= 0; i--) {
    const time = new Date(now - i * interval).toISOString()
    data.push({
      time,
      temperature: 22 + Math.random() * 4 + Math.sin(i / 12) * 2,
      humidity: 55 + Math.random() * 10 + Math.cos(i / 12) * 5,
      co2: 600 + Math.random() * 300 + Math.sin(i / 8) * 100,
      lux: 200 + Math.random() * 500 * (i % 24 > 6 && i % 24 < 18 ? 1 : 0.1),
      soil_moisture: 60 + Math.random() * 20 - (i * 0.1 % 40),
    })
  }
  return data
}

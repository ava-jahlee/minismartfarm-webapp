import { NextResponse } from 'next/server'

// InfluxDB 설정 - 환경 변수로 관리
const INFLUX_URL = process.env.INFLUX_URL || 'http://localhost:8086'
const INFLUX_TOKEN = process.env.INFLUX_TOKEN || ''
const INFLUX_ORG = process.env.INFLUX_ORG || 'your-org'
const INFLUX_BUCKET = process.env.INFLUX_BUCKET || 'smartfarm'

export const dynamic = 'force-dynamic' // 캐싱 비활성화
export const revalidate = 0

export async function GET() {
  console.log('Fetching from InfluxDB:', INFLUX_URL, INFLUX_BUCKET)
  
  try {
    // 최근 10분 데이터에서 마지막 값 가져오기
    // 실제 measurement: envaiq, light, soil, relay
    const query = `
from(bucket: "${INFLUX_BUCKET}")
  |> range(start: -10m)
  |> filter(fn: (r) => r["_measurement"] == "envaiq" or r["_measurement"] == "light" or r["_measurement"] == "soil" or r["_measurement"] == "relay")
  |> last()
`

    const response = await fetch(`${INFLUX_URL}/api/v2/query?org=${INFLUX_ORG}`, {
      method: 'POST',
      headers: {
        'Authorization': `Token ${INFLUX_TOKEN}`,
        'Content-Type': 'application/vnd.flux',
        'Accept': 'application/csv',
      },
      body: query,
      cache: 'no-store',
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('InfluxDB error:', response.status, errorText)
      throw new Error(`InfluxDB query failed: ${response.status}`)
    }

    const csvData = await response.text()
    console.log('InfluxDB response:', csvData.substring(0, 500))
    
    const data = parseInfluxCSV(csvData)
    console.log('Parsed data:', data)

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching sensor data:', error)
    
    // 에러 시 데모 데이터 반환
    return NextResponse.json({
      temperature: 23.6,
      humidity: 33,
      co2: 764,
      lux: 193,
      soil_moisture: 93,
      relay_fan: false,
      relay_pump: false,
      relay_led: true,
      _error: 'Using demo data - InfluxDB connection failed'
    })
  }
}

function parseInfluxCSV(csv: string) {
  const data: Record<string, number | boolean | string> = {
    temperature: 0,
    humidity: 0,
    co2: 0,
    lux: 0,
    soil_moisture: 0,
    relay_fan: false,
    relay_pump: false,
    relay_led: false,
  }

  const lines = csv.trim().split('\n')
  let headers: string[] = []

  for (const line of lines) {
    // 주석 건너뛰기
    if (line.startsWith('#')) continue
    
    // 빈 줄 건너뛰기
    if (!line.trim()) continue

    const parts = line.split(',')
    
    // 헤더 행 찾기
    if (line.includes('_field') && line.includes('_value')) {
      headers = parts
      continue
    }

    // 데이터 행 파싱 (_field, _value 방식)
    if (headers.length > 0) {
      const fieldIdx = headers.indexOf('_field')
      const valueIdx = headers.indexOf('_value')
      
      if (fieldIdx >= 0 && valueIdx >= 0) {
        const field = parts[fieldIdx]?.trim()
        const value = parts[valueIdx]?.trim()
        
        if (field && value) {
          if (field.startsWith('relay_')) {
            data[field] = value === '1' || value === 'true' || value === '1.0'
          } else if (field in data) {
            const numVal = parseFloat(value)
            if (!isNaN(numVal)) {
              data[field] = numVal
            }
          }
        }
      }
    }
  }

  return data
}

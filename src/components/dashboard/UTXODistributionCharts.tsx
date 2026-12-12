import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, type PieLabelRenderProps } from 'recharts'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { useThemeStore } from '../../stores/themeStore'
import { Panel } from '../common/Panel'
import { ChartSkeleton } from '../common/LoadingSkeleton'

type ExposureCategory = 'bad_type' | 'reuse' | 'none'

interface ChartData {
  name: string
  value: number
  percentage: number
  exposureCategory: ExposureCategory
  exposureLabel: string
  [key: string]: string | number
}

interface ChartTooltipProps {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: unknown }>
}

interface ChartLegendProps {
  payload?: ReadonlyArray<{ payload?: unknown }>
}

// EXPOSURE_LABELS will be translated in the component using useTranslation

const TOOLTIP_CLASS =
  'pointer-events-auto max-w-xs touch-none rounded-xl border border-rule bg-panel p-3 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6)]'

const getExposureTextColor = (category: ExposureCategory) => {
  switch (category) {
    case 'bad_type':
      return 'text-danger'
    case 'reuse':
      return 'text-accent'
    case 'none':
    default:
      return 'text-success'
  }
}

export const UTXODistributionCharts = () => {
  const { t } = useTranslation()
  const metrics = useDashboardStore((s) => s.metrics)
  const fetchMetrics = useDashboardStore((s) => s.fetchMetrics)
  const { initial, refreshing, failed } = useResourceState('metrics')
  const { getEffectiveTheme } = useThemeStore()
  const isDark = getEffectiveTheme() === 'dark'
  const scriptTypeStats = metrics.scriptTypeExposureStats || []

  const EXPOSURE_LABELS: Record<ExposureCategory, string> = {
    bad_type: t('charts.badScriptType'),
    reuse: t('charts.addressReuse'),
    none: t('charts.notExposed')
  }
  
  // Detect mobile/tablet screen size
  const [isMobile, setIsMobile] = useState(false)
  
  useEffect(() => {
    const checkMobile = () => {
      // Check for touch device or small screen
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      const isSmallScreen = window.innerWidth < 1024 // lg breakpoint
      setIsMobile(isTouchDevice || isSmallScreen)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const chartHeight = isMobile ? 400 : 500

  // While the first load is in flight (or failed), hold the layout with
  // placeholders so the section shows its own progress.
  if (initial || failed) {
    return (
      <div className="grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-2">
        {[t('charts.distributionByCount'), t('charts.distributionByBalance')].map((title, i) => (
          <Panel key={title} eyebrow={t('charts.eyebrow')} title={title} revealIndex={i} failed={failed} onRetry={fetchMetrics}>
            <div className="px-4 pb-6 pt-2 sm:px-6">
              <ChartSkeleton height={chartHeight} />
            </div>
          </Panel>
        ))}
      </div>
    )
  }

  if (scriptTypeStats.length === 0) {
    return null
  }

  const totalExposedAddresses = scriptTypeStats.reduce((sum, stat) => sum + stat.exposedCount, 0)
  const totalExposedBalance = scriptTypeStats.reduce((sum, stat) => sum + stat.exposedSat, 0)

  const countData: ChartData[] = scriptTypeStats
    .filter(stat => stat.exposedCount > 0)
    .map(stat => ({
      name: stat.scriptType,
      value: stat.exposedCount,
      percentage: totalExposedAddresses > 0 ? (stat.exposedCount / totalExposedAddresses) * 100 : 0,
      exposureCategory: stat.exposureCategory,
      exposureLabel: EXPOSURE_LABELS[stat.exposureCategory]
    }))
    .sort((a, b) => b.value - a.value)

  const balanceData: ChartData[] = scriptTypeStats
    .filter(stat => stat.exposedSat > 0)
    .map(stat => ({
      name: stat.scriptType,
      value: stat.exposedSat,
      percentage: totalExposedBalance > 0 ? (stat.exposedSat / totalExposedBalance) * 100 : 0,
      exposureCategory: stat.exposureCategory,
      exposureLabel: EXPOSURE_LABELS[stat.exposureCategory]
    }))
    .sort((a, b) => b.value - a.value)

  const formatCount = (value: number) => {
    if (value === 0) {
      return 'N/A'
    }
    return value.toLocaleString()
  }

  const formatBalance = (satoshi: number) => {
    if (satoshi === 0) return '0'
    const btc = satoshi / 100_000_000
    if (btc >= 1_000_000) {
      return `${(btc / 1_000_000).toFixed(2)}M BTC`
    } else if (btc >= 1_000) {
      return `${(btc / 1_000).toFixed(2)}K BTC`
    } else {
      return `${btc.toFixed(2)} BTC`
    }
  }

  const CustomTooltip = ({ active, payload }: ChartTooltipProps) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as ChartData
      return (
        <div className={TOOLTIP_CLASS}>
          <p className="mb-2 font-tech text-sm text-fg">{data.name}</p>
          <p className="text-xs text-fg-muted">{t('charts.shareOfExposedAddresses', { percentage: data.percentage.toFixed(2) })}</p>
          <p className="text-xs text-fg-muted">{t('charts.exposedAddresses', { replace: (formatCount(data.value)) })}</p>
          <p className="text-xs text-fg-muted">
            {t('charts.cause')}{' '}
            <span className={`font-semibold ${getExposureTextColor(data.exposureCategory)}`}>
              {data.exposureLabel}
            </span>
          </p>
        </div>
      )
    }
    return null
  }

  const CustomTooltipBalance = ({ active, payload }: ChartTooltipProps) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as ChartData
      return (
        <div className={TOOLTIP_CLASS}>
          <p className="mb-2 font-tech text-sm text-fg">{data.name}</p>
          <p className="text-xs text-fg-muted">{t('charts.shareOfExposedBalance', { percentage: data.percentage.toFixed(2) })}</p>
          <p className="text-xs text-fg-muted">
            {t('charts.exposedBalance', { balance: formatBalance(data.value) })}
          </p>
          <p className="text-xs text-fg-muted">
            {t('charts.cause')}{' '}
            <span className={`font-semibold ${getExposureTextColor(data.exposureCategory)}`}>
              {data.exposureLabel}
            </span>
          </p>
        </div>
      )
    }
    return null
  }

  const RADIAN = Math.PI / 180;

  const renderCustomLabel = (props: PieLabelRenderProps) => {
    const { cx, cy, midAngle = 0, outerRadius, name, percent = 0 } = props
    
    // Only show labels for segments larger than 3% to avoid cluttering
    if (percent < 0.03) {
      return null
    }
    
    // Adjust label positioning and size for mobile
    const radiusMultiplier = isMobile ? 1.15 : 1.2;
    const radius = outerRadius * radiusMultiplier;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
  
    return (
      <text 
        x={x} 
        y={y} 
        fill={isDark ? '#FFFFFF' : '#000000'}
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        fontFamily="Geist Mono Variable, ui-monospace, monospace"
        fontSize={isMobile ? 10 : 12}
        fontWeight="500"
        letterSpacing="0.04em"
      >
        {name}
      </text>
    );
  }
  
  const renderLabelLine = (props: PieLabelRenderProps) => {
    const { cx, cy, midAngle = 0, outerRadius, percent = 0 } = props
    
    if (percent < 0.03) {
      return <g />
    }

    // Adjust label line length for mobile
    const lineLength = isMobile ? 18 : 24;
    const radius = outerRadius * 1.05
    const x1 = cx + radius * Math.cos(-midAngle * RADIAN)
    const y1 = cy + radius * Math.sin(-midAngle * RADIAN)
    const x2 = cx + (outerRadius + lineLength) * Math.cos(-midAngle * RADIAN)
    const y2 = cy + (outerRadius + lineLength) * Math.sin(-midAngle * RADIAN)

    return (
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'}
        strokeWidth={1}
      />
    )
  }

  const getLegendSwatchStyle = (entry: ChartData, data: ChartData[]) => {
    const index = data.findIndex(
      d => d.name === entry.name && d.exposureCategory === entry.exposureCategory
    )
    const colorIndex = index >= 0 ? index % COLORS.length : 0
    const baseColor = COLORS[colorIndex]

    if (entry.exposureCategory === 'bad_type') {
      const dotColor = isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)'
      return {
        backgroundColor: baseColor,
        backgroundImage: `radial-gradient(circle at 4px 4px, ${dotColor} 1.5px, transparent 0)`,
        backgroundSize: '8px 8px'
      }
    }

    if (entry.exposureCategory === 'reuse') {
      const stripeColor = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.4)'
      return {
        backgroundColor: baseColor,
        backgroundImage: `linear-gradient(135deg, ${stripeColor} 25%, transparent 25%, transparent 50%, ${stripeColor} 50%, ${stripeColor} 75%, transparent 75%, transparent)`,
        backgroundSize: '8px 8px'
      }
    }

    return {
      backgroundColor: baseColor
    }
  }

  const renderLegendFor = (data: ChartData[]) => (props: ChartLegendProps) => {
    const { payload } = props

    if (!payload || !payload.length) {
      return null
    }

    return (
      <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-rule pt-4 text-xs sm:grid-cols-2">
        {payload.map((entry) => {
          const item = entry.payload as ChartData
          const swatchStyle = getLegendSwatchStyle(item, data)

          return (
            <li
              key={item.name}
              className="flex min-w-0 items-center gap-2 text-fg-muted"
            >
              <span
                className="h-2.5 w-2.5 shrink-0"
                style={swatchStyle}
              />
              <span className="truncate">
                <span className="font-tech text-fg">
                  {item.name}
                </span>
                <span className="ml-1 text-fg-muted">
                  ({item.percentage.toFixed(1)}%) • {item.exposureLabel}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    )
  }


  if (countData.length === 0 && balanceData.length === 0) {
    return null
  }

  // Journey palette: the #FFA533 accent first (as on qbtc.net's supply bars),
  // then the coin gold, the #9B9B9B muted grey and white/black neutrals.
  const COLORS = isDark
    ? ['#FFA533', '#9B9B9B', '#DC9B1A', '#FFFFFF', '#FFD299', '#5F5F5F', '#B36B0E', '#C8C8C8', '#313131']
    : ['#FFA533', '#9B9B9B', '#DC9B1A', '#000000', '#FFD299', '#5F5F5F', '#B36B0E', '#C8C8C8', '#E6E6E6']

  const renderPatternDefs = (
    data: ChartData[],
    prefix: string
  ) => (
    <defs>
      {data.map((entry, index) => {
        const baseColor = COLORS[index % COLORS.length]
        if (entry.exposureCategory === 'bad_type') {
          return (
            <pattern
              key={`${prefix}-dots-${index}`}
              id={`${prefix}-dots-${index}`}
              patternUnits="userSpaceOnUse"
              width={8}
              height={8}
            >
              <rect width="8" height="8" fill={baseColor} />
              <circle cx="4" cy="4" r="1.5" fill={isDark ? '#ffffff' : '#000000'} opacity={isDark ? 0.3 : 0.4} />
            </pattern>
          )
        }
        if (entry.exposureCategory === 'reuse') {
          return (
            <pattern
              key={`${prefix}-stripes-${index}`}
              id={`${prefix}-stripes-${index}`}
              patternUnits="userSpaceOnUse"
              width={8}
              height={8}
              patternTransform="rotate(45)"
            >
              <rect width="8" height="8" fill={baseColor} />
              <rect width="4" height="8" fill={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'} />
            </pattern>
          )
        }
        return null
      })}
    </defs>
  )

  const getFillForEntry = (entry: ChartData, index: number, prefix: string) => {
    const baseColor = COLORS[index % COLORS.length]
    if (entry.exposureCategory === 'bad_type') {
      return `url(#${prefix}-dots-${index})`
    }
    if (entry.exposureCategory === 'reuse') {
      return `url(#${prefix}-stripes-${index})`
    }
    return baseColor
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-2">
        {/* Count Distribution Chart */}
        {countData.length > 0 && (
          <Panel eyebrow={t('charts.eyebrow')} title={t('charts.distributionByCount')} revealIndex={0} refreshing={refreshing}>
            <div className="px-2 pb-6 pt-2 sm:px-6">
              <ResponsiveContainer width="100%" height={chartHeight}>
                <PieChart margin={{ bottom: 0, top: 0, left: 0, right: 0 }}>
                  <Pie
                    data={countData}
                    cx="50%"
                    cy="50%"
                    innerRadius={isMobile ? 60 : 90}
                    outerRadius={isMobile ? 100 : 140}
                    paddingAngle={0}
                    dataKey="value"
                    animationDuration={1400}
                    animationEasing="ease-out"
                    labelLine={renderLabelLine}
                    label={renderCustomLabel}
                    stroke={isDark ? '#181818' : '#FFFFFF'}
                    strokeWidth={1}
                  >
                    {renderPatternDefs(countData, 'count')}
                    {countData.map((entry, index) => (
                      <Cell
                        key={`cell-count-${index}`}
                        fill={getFillForEntry(entry, index, 'count')}
                        stroke={isDark ? '#181818' : '#FFFFFF'}
                        strokeWidth={1}
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={<CustomTooltip />}
                    allowEscapeViewBox={{ x: false, y: false }}
                  />
                  <Legend content={renderLegendFor(countData)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        )}

        {/* Balance Distribution Chart */}
        {balanceData.length > 0 && (
          <Panel eyebrow={t('charts.eyebrow')} title={t('charts.distributionByBalance')} revealIndex={1} refreshing={refreshing}>
            <div className="px-2 pb-6 pt-2 sm:px-6">
              <ResponsiveContainer width="100%" height={chartHeight}>
                <PieChart margin={{ bottom: 0, top: 10, left: 0, right: 0 }}>
                  <Pie
                    data={balanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={isMobile ? 60 : 90}
                    outerRadius={isMobile ? 100 : 140}
                    paddingAngle={0}
                    dataKey="value"
                    animationDuration={1400}
                    animationEasing="ease-out"
                    labelLine={renderLabelLine}
                    label={renderCustomLabel}
                    stroke={isDark ? '#181818' : '#FFFFFF'}
                    strokeWidth={1}
                  >
                    {renderPatternDefs(balanceData, 'balance')}
                    {balanceData.map((entry, index) => (
                      <Cell
                        key={`cell-balance-${index}`}
                        fill={getFillForEntry(entry, index, 'balance')}
                        stroke={isDark ? '#181818' : '#FFFFFF'}
                        strokeWidth={1}
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={<CustomTooltipBalance />}
                    allowEscapeViewBox={{ x: false, y: false }}
                  />
                  <Legend content={renderLegendFor(balanceData)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        )}
      </div>
    </div>
  )
}


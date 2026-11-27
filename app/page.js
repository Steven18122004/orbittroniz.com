'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { jsPDF } from 'jspdf'

const DEMO_ROBOTS = [
  { name: 'Robo-01', model: 'Addverb', warehouse: 'Bhosari', battery: 85, x: 80, y: 80, status: 'Working', task: 'Pick Box A-12', temperature: 38, vibration: 2.1, hours_worked: 120 },
  { name: 'Robo-02', model: 'Peppermint', warehouse: 'Bhosari', battery: 45, x: 240, y: 160, status: 'Working', task: 'Deliver Shelf 3', temperature: 42, vibration: 3.5, hours_worked: 98 },
  { name: 'Robo-03', model: 'Swaayatt', warehouse: 'Chakan', battery: 18, x: 400, y: 240, status: 'Battery Low', task: 'Charging Needed', temperature: 45, vibration: 5.2, hours_worked: 200 },
  { name: 'Robo-04', model: 'Addverb', warehouse: 'Bhosari', battery: 92, x: 560, y: 80, status: 'Working', task: 'Pick Box B-05', temperature: 36, vibration: 1.8, hours_worked: 150 },
  { name: 'Robo-05', model: 'GreyOrange', warehouse: 'Pimpri', battery: 65, x: 160, y: 320, status: 'Stuck', task: 'Stuck at Aisle 3', temperature: 50, vibration: 7.8, hours_worked: 180 },
  { name: 'Robo-06', model: 'Peppermint', warehouse: 'Chakan', battery: 78, x: 600, y: 320, status: 'Working', task: 'Cleaning Floor 2', temperature: 39, vibration: 2.5, hours_worked: 110 },
]

export default function Home() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('demo@orbittroniz.com')
  const [password, setPassword] = useState('Demo1234')
  const [robots, setRobots] = useState(DEMO_ROBOTS)
  const [selected, setSelected] = useState(DEMO_ROBOTS[0])
  const [warehouse, setWarehouse] = useState('All')
  const [lang, setLang] = useState('EN')
  const [lowData, setLowData] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [newRobot, setNewRobot] = useState({ name: '', model: 'Addverb', warehouse: 'Bhosari' })
  const [toast, setToast] = useState('')

  const T = {
    EN: { total: 'Total Robots', active: 'Active', stuck: 'Stuck', low: 'Battery Low', map: 'Warehouse Live Map', control: 'Remote Control', health: 'Robot Health', ai: 'AI Predictive Maintenance', alerts: 'Alerts', tasks: 'Tasks Today', saved: 'Labour Cost Saved Today', download: 'Download Report', whatsapp: 'Send WhatsApp Alert', add: 'Add Robot' },
    HI: { total: 'Kul Robot', active: 'Active', stuck: 'Ruka Hua', low: 'Battery Low', map: 'Warehouse Live Map', control: 'Remote Control', health: 'Robot Health', ai: 'AI Predictive Maintenance', alerts: 'Alerts', tasks: 'Aaj Tasks', saved: 'Aaj Bachat', download: 'Report Download', whatsapp: 'WhatsApp Alert Bhejo', add: 'Robot Jodo' }
  }[lang]

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  // Live simulation - updates every 2 sec - Real working model
  useEffect(() => {
    const interval = setInterval(() => {
      setRobots(prev => prev.map(r => {
        let nb = Math.max(5, r.battery - 0.3)
        let nx = Math.min(720, Math.max(0, r.x + Math.floor(Math.random() * 7) - 2))
        let ny = Math.min(380, Math.max(0, r.y + Math.floor(Math.random() * 5) - 2))
        let ns = nb < 20 ? 'Battery Low' : r.status === 'Stuck' ? 'Stuck' : 'Working'
        return { ...r, battery: parseFloat(nb.toFixed(1)), x: nx, y: ny, status: ns, temperature: r.temperature + (Math.random() - 0.5) }
      }))
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  // Load from Supabase if available - falls back to demo if no DB
  useEffect(() => {
    async function load() {
      try {
        const { data } = await supabase.from('robots').select('*')
        if (data && data.length > 0) setRobots(data)
      } catch (e) { /* use demo */ }
    }
    load()
  }, [])

  const filtered = warehouse === 'All' ? robots : robots.filter(r => r.warehouse === warehouse)
  const active = robots.filter(r => r.status === 'Working').length
  const stuck = robots.filter(r => r.status === 'Stuck').length
  const low = robots.filter(r => r.battery < 20).length

  const getRisk = (r) => {
    const risk = Math.round((r.temperature - 35) * 2 + r.vibration * 5)
    if (risk > 80) return { pct: risk, label: 'FAILURE IN 7 DAYS - Service Now Rs 2,000, Else Rs 25,000', color: '#EF4444' }
    if (risk > 40) return { pct: risk, label: 'Check in 15 Days', color: '#F59E0B' }
    return { pct: risk, label: 'Healthy', color: '#10B981' }
  }

  const move = (dir) => {
    setRobots(prev => prev.map(r => {
      if (r.name !== selected.name) return r
      let nx = r.x, ny = r.y
      if (dir === 'up') ny -= 20
      if (dir === 'down') ny += 20
      if (dir === 'left') nx -= 20
      if (dir === 'right') nx += 20
      return { ...r, x: Math.max(0, Math.min(720, nx)), y: Math.max(0, Math.min(380, ny)) }
    }))
    showToast(`Command sent to ${selected.name} - ${dir.toUpperCase()}`)
  }

  const downloadReport = () => {
    const doc = new jsPDF()
    doc.setFontSize(18); doc.text('Orbittroniz Robo OS - Daily Report', 15, 20)
    doc.setFontSize(11); doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 15, 32)
    doc.text(`Total Robots: ${robots.length} | Active: ${active} | Stuck: ${stuck}`, 15, 42)
    doc.text(`Tasks Today: 1200 | Labour Saved: Rs 4,500`, 15, 52)
    doc.text(`Month Saving: Rs 1,35,000`, 15, 62)
    doc.text('--- Robot Attendance ---', 15, 75)
    robots.forEach((r, i) => { doc.text(`${r.name} | ${r.model} | ${r.warehouse} | ${r.hours_worked}h | ${r.status}`, 15, 85 + i * 8) })
    doc.text('--- AI Predictions ---', 15, 140)
    robots.forEach((r, i) => { const g = getRisk(r); doc.text(`${r.name} - Risk ${g.pct}% - ${g.label}`, 15, 150 + i * 8) })
    doc.text('GST Invoice: Rs 999 + 18% GST = Rs 1,179 | Orbittroniz, Pune', 15, 210)
    doc.save('Orbittroniz-Report.pdf')
    showToast('Report PDF Downloaded')
  }

  const addRobot = () => {
    if (!newRobot.name) { showToast('Enter Robot Name'); return }
    const nr = { ...newRobot, battery: 88, x: 100, y: 100, status: 'Working', task: 'New Task Assigned', temperature: 37, vibration: 2.0, hours_worked: 0 }
    setRobots([...robots, nr]); setShowAdd(false); showToast(`${newRobot.name} Added`)
  }

  // LOGIN SCREEN - Professional, No cartoon
  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0B1220', color: '#fff', padding: 20 }}>
        <div style={{ width: '100%', maxWidth: 420, background: '#111A2E', border: '1px solid #1E2A44', borderRadius: 12, padding: 28 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#FF6B00', fontWeight: 700 }}>ORBITTRONIZ</div>
          <h1 style={{ fontSize: 26, margin: '10px 0 6px', lineHeight: 1.2 }}>Robotics Fleet<br/>Operating System</h1>
          <p style={{ color: '#94A3B8', fontSize: 13, margin: 0 }}>Manage all robots. One platform. For Indian warehouses.</p>
          <div style={{ marginTop: 22 }}>
            <label style={{ fontSize: 12, color: '#CBD5E1' }}>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', margin: '6px 0 12px', padding: 12, borderRadius: 8, border: '1px solid #26324D', background: '#0B1220', color: '#fff' }} />
            <label style={{ fontSize: 12, color: '#CBD5E1' }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', margin: '6px 0 18px', padding: 12, borderRadius: 8, border: '1px solid #26324D', background: '#0B1220', color: '#fff' }} />
            <button onClick={() => setUser({ email })} style={{ width: '100%', padding: 13, borderRadius: 8, border: 'none', background: '#FF6B00', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Sign In to Dashboard</button>
            <div style={{ marginTop: 14, background: '#0B1220', border: '1px dashed #26324D', borderRadius: 8, padding: 12, fontSize: 12, color: '#94A3B8' }}>Demo Login<br/><b style={{ color: '#fff' }}>demo@orbittroniz.com / Demo1234</b><br/>Simulator Mode - Virtual Robots for Demo</div>
            <div style={{ marginTop: 12, fontSize: 11, color: '#64748B', textAlign: 'center' }}>Made in Pune, India • Rs 999 / month • Free 7-day Trial</div>
          </div>
        </div>
      </div>
    )
  }

  // DASHBOARD - Formant style
  return (
    <div style={{ minHeight: '100vh', background: '#0B1220', color: '#fff' }}>
      {/* Top Banner - Honest */}
      <div style={{ background: '#F59E0B', color: '#000', fontSize: 12, fontWeight: 700, textAlign: 'center', padding: '8px 12px' }}>SIMULATOR MODE — Virtual Robots for Demo • Connect Real Robot to Go Live • Switch to Live Phone Test</div>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderBottom: '1px solid #1E2A44', flexWrap: 'wrap', gap: 10 }}>
        <div><span style={{ color: '#FF6B00', fontWeight: 800, letterSpacing: 1 }}>ORBITTRONIZ</span> <span style={{ color: '#94A3B8', fontSize: 13 }}>Robo OS</span></div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <select value={warehouse} onChange={e => setWarehouse(e.target.value)} style={{ background: '#111A2E', color: '#fff', border: '1px solid #26324D', padding: '8px 10px', borderRadius: 8 }}><option>All</option><option>Bhosari</option><option>Chakan</option><option>Pimpri</option></select>
          <button onClick={() => setLang(lang === 'EN' ? 'HI' : 'EN')} style={{ background: '#111A2E', color: '#fff', border: '1px solid #26324D', padding: '8px 12px', borderRadius: 8 }}>{lang === 'EN' ? 'Hindi' : 'English'}</button>
          <button onClick={() => setLowData(!lowData)} style={{ background: lowData ? '#FF6B00' : '#111A2E', color: '#fff', border: '1px solid #26324D', padding: '8px 12px', borderRadius: 8 }}>Low Data: {lowData ? 'ON' : 'OFF'}</button>
          <button onClick={() => setUser(null)} style={{ background: '#1E2A44', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 8 }}>Logout</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12, padding: 20 }}>
        {[{ l: T.total, v: robots.length }, { l: T.active, v: active }, { l: T.stuck, v: stuck }, { l: T.low, v: low }, { l: T.tasks, v: '1,200' }, { l: T.saved, v: 'Rs 4,500' }].map((c, i) => (
          <div key={i} style={{ background: '#111A2E', border: '1px solid #1E2A44', borderRadius: 12, padding: 16 }}><div style={{ fontSize: 12, color: '#94A3B8' }}>{c.l}</div><div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{c.v}</div></div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16, padding: '0 20px 20px' }}>
        {/* MAP */}
        <div style={{ background: '#111A2E', border: '1px solid #1E2A44', borderRadius: 12, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}><b>{T.map} — {warehouse}</b><button onClick={() => setShowAdd(true)} style={{ background: '#FF6B00', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 8, fontWeight: 700 }}>{T.add}</button></div>
          {!lowData && (
            <div style={{ position: 'relative', width: '100%', height: 400, background: '#0B1220', border: '1px solid #1E2A44', borderRadius: 8, overflow: 'hidden', backgroundImage: 'linear-gradient(#1E2A44 1px, transparent 1px), linear-gradient(90deg, #1E2A44 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
              {filtered.map((r, i) => (
                <div key={i} onClick={() => setSelected(r)} style={{ position: 'absolute', left: r.x, top: r.y, width: 38, height: 38, borderRadius: '50%', background: r.status === 'Working' ? '#10B981' : r.status === 'Stuck' ? '#EF4444' : '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, cursor: 'pointer', border: selected.name === r.name ? '3px solid #fff' : '2px solid #0B1220', color: '#fff' }}>{r.name.replace('Robo-', 'R')}</div>
              ))}
              <div style={{ position: 'absolute', bottom: 10, left: 10, fontSize: 11, color: '#94A3B8', background: '#111A2E', padding: '6px 10px', borderRadius: 6 }}>Live • Updates every 2s • Click robot to control</div>
            </div>
          )}
          {lowData && <div style={{ padding: 14, background: '#0B1220', borderRadius: 8, fontSize: 13 }}>{filtered.map(r => <div key={r.name} style={{ padding: '8px 0', borderBottom: '1px solid #1E2A44' }}>{r.name} — {r.warehouse} — Battery {r.battery}% — {r.status}</div>)}</div>}
        </div>

        {/* DETAILS + CONTROL */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 16 }}>
          <div style={{ background: '#111A2E', border: '1px solid #1E2A44', borderRadius: 12, padding: 16 }}>
            <b>{T.health} — {selected.name}</b>
            <div style={{ fontSize: 13, color: '#CBD5E1', marginTop: 10, lineHeight: 1.8 }}>Model: {selected.model}<br/>Warehouse: {selected.warehouse}<br/>Task: {selected.task}<br/>Temp: {selected.temperature.toFixed(1)}°C • Vibration: {selected.vibration}<br/>Hours: {selected.hours_worked}h</div>
            <div style={{ marginTop: 12 }}><div style={{ fontSize: 12, color: '#94A3B8' }}>Battery {selected.battery}%</div><div style={{ height: 10, background: '#0B1220', borderRadius: 6, marginTop: 6, overflow: 'hidden' }}><div style={{ width: `${selected.battery}%`, height: '100%', background: selected.battery < 20 ? '#EF4444' : '#10B981' }} /></div></div>
            <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
              <button onClick={downloadReport} style={{ background: '#fff', color: '#000', border: 'none', padding: '10px 12px', borderRadius: 8, fontWeight: 700 }}>{T.download}</button>
              <button onClick={() => showToast(`WhatsApp Alert Sent: ${selected.name} - Battery ${selected.battery}% - Charge karo`)} style={{ background: '#10B981', color: '#fff', border: 'none', padding: '10px 12px', borderRadius: 8, fontWeight: 700 }}>{T.whatsapp}</button>
            </div>
          </div>

          <div style={{ background: '#111A2E', border: '1px solid #1E2A44', borderRadius: 12, padding: 16 }}>
            <b>{T.control} — {selected.name}</b>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 14, maxWidth: 220 }}>
              <div /><button onClick={() => move('up')} style={{ padding: 12, borderRadius: 8, background: '#1E2A44', color: '#fff', border: 'none', fontWeight: 700 }}>↑</button><div />
              <button onClick={() => move('left')} style={{ padding: 12, borderRadius: 8, background: '#1E2A44', color: '#fff', border: 'none', fontWeight: 700 }}>←</button>
              <button onClick={() => showToast(`STOP sent to ${selected.name}`)} style={{ padding: 12, borderRadius: 8, background: '#EF4444', color: '#fff', border: 'none', fontWeight: 700 }}>STOP</button>
              <button onClick={() => move('right')} style={{ padding: 12, borderRadius: 8, background: '#1E2A44', color: '#fff', border: 'none', fontWeight: 700 }}>→</button>
              <div /><button onClick={() => move('down')} style={{ padding: 12, borderRadius: 8, background: '#1E2A44', color: '#fff', border: 'none', fontWeight: 700 }}>↓</button><div />
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
              <button onClick={() => move('up')} style={{ padding: '8px 10px', borderRadius: 6, background: '#0B1220', color: '#fff', border: '1px solid #26324D' }}>Aage Jao</button>
              <button onClick={() => move('left')} style={{ padding: '8px 10px', borderRadius: 6, background: '#0B1220', color: '#fff', border: '1px solid #26324D' }}>Left Lo</button>
              <button onClick={() => showToast('Robot ko Charging par bheja')} style={{ padding: '8px 10px', borderRadius: 6, background: '#0B1220', color: '#fff', border: '1px solid #26324D' }}>Charge Par Jao</button>
            </div>
          </div>
        </div>

        {/* AI + ALERTS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 16 }}>
          <div style={{ background: '#111A2E', border: '1px solid #1E2A44', borderRadius: 12, padding: 16 }}>
            <b>{T.ai}</b>
            <div style={{ marginTop: 12 }}>{robots.map((r, i) => { const g = getRisk(r); return (<div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #1E2A44', fontSize: 13 }}><span>{r.name} • {r.temperature.toFixed(0)}°C • Vib {r.vibration}</span><span style={{ color: g.color, fontWeight: 700 }}>{g.pct}% — {g.label.split(' - ')[0]}</span></div>) })}</div>
          </div>
          <div style={{ background: '#111A2E', border: '1px solid #1E2A44', borderRadius: 12, padding: 16 }}>
            <b>{T.alerts}</b>
            <div style={{ marginTop: 12 }}>{robots.filter(r => r.battery < 20 || r.status === 'Stuck').map((r, i) => (<div key={i} style={{ background: '#7F1D1D', borderRadius: 8, padding: 12, marginBottom: 8, fontSize: 13 }}>{r.name} — {r.warehouse} — {r.status} — Battery {r.battery}% — {r.task}</div>))}{robots.filter(r => r.battery >= 20 && r.status !== 'Stuck').length > 0 && <div style={{ fontSize: 12, color: '#94A3B8' }}>Other robots healthy. Uptime 92%.</div>}</div>
          </div>
        </div>

        {/* PRICING */}
        <div style={{ background: '#111A2E', border: '1px solid #1E2A44', borderRadius: 12, padding: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div><b>Orbittroniz Pricing</b><div style={{ color: '#94A3B8', fontSize: 13, marginTop: 4 }}>Rs 999 / month per Warehouse • Rs 4,999 / month per Factory • Free 7-day Trial • Pay via UPI</div></div>
          <button onClick={() => showToast('UPI Payment Link: orbittroniz@upi - Rs 999/month')} style={{ background: '#FF6B00', color: '#fff', border: 'none', padding: '12px 18px', borderRadius: 8, fontWeight: 700 }}>Pay Rs 999 via UPI</button>
        </div>
      </div>

      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ background: '#111A2E', borderRadius: 12, padding: 20, width: '100%', maxWidth: 380 }}>
            <b>Add Robot</b>
            <input placeholder="Robot Name - e.g. Robo-07" value={newRobot.name} onChange={e => setNewRobot({ ...newRobot, name: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', marginTop: 12, padding: 12, borderRadius: 8, background: '#0B1220', color: '#fff', border: '1px solid #26324D' }} />
            <select value={newRobot.model} onChange={e => setNewRobot({ ...newRobot, model: e.target.value })} style={{ width: '100%', marginTop: 10, padding: 12, borderRadius: 8, background: '#0B1220', color: '#fff', border: '1px solid #26324D' }}><option>Addverb</option><option>Peppermint</option><option>Swaayatt</option><option>GreyOrange</option><option>Custom</option></select>
            <select value={newRobot.warehouse} onChange={e => setNewRobot({ ...newRobot, warehouse: e.target.value })} style={{ width: '100%', marginTop: 10, padding: 12, borderRadius: 8, background: '#0B1220', color: '#fff', border: '1px solid #26324D' }}><option>Bhosari</option><option>Chakan</option><option>Pimpri</option></select>
            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}><button onClick={addRobot} style={{ flex: 1, padding: 12, background: '#FF6B00', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700 }}>Add</button><button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: 12, background: '#1E2A44', color: '#fff', border: 'none', borderRadius: 8 }}>Cancel</button></div>
          </div>
        </div>
      )}

      {toast && <div style={{ position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: '#fff', color: '#000', padding: '12px 18px', borderRadius: 8, fontWeight: 700, fontSize: 13, zIndex: 100, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>{toast}</div>}
      <div style={{ textAlign: 'center', padding: '10px 0 24px', color: '#64748B', fontSize: 11 }}>Orbittroniz Robo OS — Software to Manage Robots — We do not manufacture robots, we manage them — Made in Pune, India</div>
    </div>
  )
}

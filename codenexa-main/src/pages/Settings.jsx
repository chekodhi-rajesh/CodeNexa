import { useEffect, useState } from 'react'
import Field from '../components/Field.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { api } from '../api/client.js'
import { validateReset } from '../utils/validate.js'
import { DAY_NAMES, describeDays, formatTime } from '../utils/alarm.js'
import { permission, requestPermission, showReminder, playChime, pushSupported, currentPushSubscription, enablePush, disablePush, registerServiceWorker } from '../utils/notify.js'
const STYLES = [['notes', 'Simple Notes'], ['steps', 'Step-by-Step'], ['visual', 'Visual Learning'], ['interactive', 'Interactive Learning']]
const GOALS = [15, 30, 45, 60, 90]
const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch { return '' } }
const why = (e) => Object.values(e.fields || {}).join(' ') || e.message
const Msg = ({ m }) => (m ? <p role="status" className={'form-msg ' + (m.ok ? 'ok' : 'bad')}>{m.text}</p> : null)
const PERM = {
  granted: 'Notifications are allowed for CodeNexa.',
  default: 'Notifications are not allowed yet. Click "Allow notifications" so the browser can show your reminder.',
  denied: 'Notifications are blocked for this site. Click the lock icon in the address bar, set Notifications to Allow, then reload the page.',
  unsupported: 'This browser does not support notifications, so only the in-page reminder will appear.' }

export default function Settings() {
  const { settings, error, save } = useSettings() || {}
  const [prefs, setPrefs] = useState(null); const [alarm, setAlarm] = useState(null); const [perm, setPerm] = useState(permission())
  const [prefMsg, setPrefMsg] = useState(null); const [alarmMsg, setAlarmMsg] = useState(null); const [testMsg, setTestMsg] = useState(null)
  const [push, setPush] = useState({ ready: false, enabled: false, key: '', on: false, busy: false, msg: null })
  const [pw, setPw] = useState({ current: '', password: '', confirm: '' }); const [pwErr, setPwErr] = useState({}); const [pwMsg, setPwMsg] = useState(null); const [busy, setBusy] = useState('')
  useEffect(() => { if (settings) { setPrefs({ lessonStyle: settings.lessonStyle, dailyGoalMinutes: settings.dailyGoalMinutes, showOnLeaderboard: settings.showOnLeaderboard }); setAlarm({ ...settings.alarm }) } }, [settings])
  useEffect(() => {   // is background push set up on the server, and is this device already subscribed?
    let live = true
    ;(async () => {
      try { const k = await api('/push/key'); const sub = pushSupported() ? await currentPushSubscription() : null; if (live) setPush(p => ({ ...p, ready: true, enabled: k.enabled, key: k.publicKey || '', on: Boolean(sub) })) }
      catch { if (live) setPush(p => ({ ...p, ready: true })) }
    })()
    return () => { live = false }
  }, [])
  if (error) return <div className="page-stub"><div className="alert" role="alert">{error}</div></div>
  if (!prefs || !alarm) return <div className="page-stub" role="status">Loading your settings…</div>

  async function savePrefs() {
    setBusy('prefs'); setPrefMsg(null)
    try { await save(prefs); setPrefMsg({ ok: true, text: 'Learning preferences saved.' }) } catch (e) { setPrefMsg({ ok: false, text: why(e) }) } finally { setBusy('') }
  }
  async function saveAlarm() {
    setBusy('alarm'); setAlarmMsg(null)
    try {
      await save({ alarm: { enabled: alarm.enabled, time: alarm.time, days: alarm.days, sound: alarm.sound, timezone: zone() } })
      if (alarm.enabled && permission() === 'default') setPerm(await requestPermission())
      setAlarmMsg({ ok: true, text: alarm.enabled ? `Saved. You will be reminded at ${formatTime(alarm.time)} ${describeDays(alarm.days)} while CodeNexa is open in your browser.` : 'Saved. The daily reminder is off.' })
    } catch (e) { setAlarmMsg({ ok: false, text: why(e) }) } finally { setBusy('') }
  }
  async function togglePush() {
    setPush(p => ({ ...p, busy: true, msg: null }))
    try {
      if (push.on) {
        const endpoint = await disablePush(); if (endpoint) await api('/push/subscribe', { method: 'DELETE', body: { endpoint } })
        setPush(p => ({ ...p, on: false, busy: false, msg: { ok: true, text: 'Background reminders are off on this device.' } }))
      } else {
        let perm = permission(); if (perm === 'default') perm = await requestPermission(); setPerm(perm)
        if (perm !== 'granted') throw new Error(PERM[perm])
        await registerServiceWorker(); const subscription = await enablePush(push.key)
        await api('/push/subscribe', { method: 'POST', body: { subscription } })
        setPush(p => ({ ...p, on: true, busy: false, msg: { ok: true, text: 'Background reminders are on for this device. Make sure the alarm above is switched on and saved.' } }))
      }
    } catch (e) { setPush(p => ({ ...p, busy: false, msg: { ok: false, text: e.message || 'Could not change background reminders.' } })) }
  }
  async function allow() { setPerm(await requestPermission()) }
  async function sendTest() {
    setTestMsg(null); let p = permission(); if (p === 'default') { p = await requestPermission(); setPerm(p) }
    if (alarm.sound) playChime()
    if (p !== 'granted') return setTestMsg({ ok: false, text: 'Notifications are not allowed, so only the sound can play. ' + PERM[p] })
    const ok = await showReminder({ title: 'CodeNexa test reminder 🐍', body: 'This is how your daily reminder will look.' })
    setTestMsg(ok ? { ok: true, text: 'Test sent. If you saw nothing, check your system notification and Focus or Do Not Disturb settings.' } : { ok: false, text: 'The browser could not show the notification.' })
  }
  async function changePassword(e) {
    e.preventDefault(); setPwMsg(null)
    const v = validateReset({ password: pw.password, confirm: pw.confirm }); if (!pw.current) v.current = 'Enter your current password.'
    setPwErr(v); if (Object.keys(v).length) return
    setBusy('pw')
    try { await api('/auth/change-password', { method: 'POST', body: { current: pw.current, password: pw.password } }); setPw({ current: '', password: '', confirm: '' }); setPwMsg({ ok: true, text: 'Password changed. You stay logged in on this device.' }) }
    catch (err) { setPwErr(err.fields || {}); setPwMsg({ ok: false, text: err.message }) } finally { setBusy('') }
  }
  const toggleDay = (d) => setAlarm({ ...alarm, days: alarm.days.includes(d) ? alarm.days.filter(x => x !== d) : [...alarm.days, d].sort() })
  return (<div className="section"><div className="container lesson"><h1>Settings</h1><p className="lead">Your account and learning preferences.</p>
    <section className="card setting"><h2>Learning preferences</h2>
      <div className="field"><label htmlFor="style">Default lesson style</label>
        <select id="style" className="codeinput" value={prefs.lessonStyle} onChange={e => setPrefs({ ...prefs, lessonStyle: e.target.value })}>{STYLES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
      <div className="field"><label htmlFor="goal">Daily study goal</label>
        <select id="goal" className="codeinput" value={prefs.dailyGoalMinutes} onChange={e => setPrefs({ ...prefs, dailyGoalMinutes: Number(e.target.value) })}>{GOALS.map(g => <option key={g} value={g}>{g} minutes</option>)}</select></div>
      <label className="check"><input type="checkbox" checked={prefs.showOnLeaderboard} onChange={e => setPrefs({ ...prefs, showOnLeaderboard: e.target.checked })} /> Show me on the leaderboard (only my username, XP, level and streak are shared)</label>
      <button className="btn btn-primary" onClick={savePrefs} disabled={busy === 'prefs'}>{busy === 'prefs' ? 'Saving…' : 'Save preferences'}</button><Msg m={prefMsg} /></section>

    <section className="card setting"><h2>⏰ Smart Learning Alarm</h2>
      <label className="check"><input type="checkbox" checked={alarm.enabled} onChange={e => setAlarm({ ...alarm, enabled: e.target.checked })} /> Remind me to learn every day</label>
      <div className="field"><label htmlFor="atime">Reminder time</label><input id="atime" type="time" className="codeinput" value={alarm.time} onChange={e => setAlarm({ ...alarm, time: e.target.value })} style={{ maxWidth: 180 }} /></div>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}><legend style={{ fontWeight: 600, fontSize: '.9rem', marginBottom: 6 }}>Days</legend>
        <div className="daychips">{DAY_NAMES.map((n, d) => <label key={n} className={'daychip' + (alarm.days.includes(d) ? ' on' : '')}><input type="checkbox" checked={alarm.days.includes(d)} onChange={() => toggleDay(d)} />{n}</label>)}</div></fieldset>
      <label className="check"><input type="checkbox" checked={alarm.sound} onChange={e => setAlarm({ ...alarm, sound: e.target.checked })} /> Play a short chime when CodeNexa is open</label>
      <div className="alert info" role="status"><strong>Notifications:</strong> {PERM[perm]}</div>
      <div className="push-box"><strong>Reminders when CodeNexa is closed</strong>
        {!push.ready ? <p className="muted">Checking…</p>
          : !push.enabled ? <p className="muted">Not set up on this server yet. The site administrator needs to add push keys (see the setup guide). Until then you get reminders while CodeNexa is open.</p>
          : !pushSupported() ? <p className="muted">This browser does not support background push. On iPhone and iPad, add CodeNexa to your Home Screen first.</p>
          : (<><p className="muted">{push.on ? 'On for this device. The server will send your reminder at the saved time, even if the browser is closed.' : 'Turn this on for each device where you want a reminder with the browser closed.'}</p>
            <button className="btn" onClick={togglePush} disabled={push.busy}>{push.busy ? 'Please wait…' : push.on ? 'Turn off background reminders' : 'Turn on background reminders'}</button></>)}
        <Msg m={push.msg} /></div>
      <div className="actions-row" style={{ marginTop: 0 }}>
        {perm === 'default' && <button className="btn" onClick={allow}>Allow notifications</button>}
        <button className="btn" onClick={sendTest}>Send a test reminder</button>
        <button className="btn btn-primary" onClick={saveAlarm} disabled={busy === 'alarm'}>{busy === 'alarm' ? 'Saving…' : 'Save alarm'}</button></div>
      <Msg m={alarmMsg} /><Msg m={testMsg} />
      <details className="limits"><summary>How reminders work, and what they cannot do</summary><ul>
        <li>Your reminder appears at the chosen time while CodeNexa is open in your browser, even in a background tab or a minimised window.</li>
        <li>If the browser is fully closed, the computer is asleep or off, or Do Not Disturb, Focus or battery saver is on, a website cannot show the reminder or force a sound to play.</li>
        <li>The chime is best-effort: browsers can block sound until you have clicked on the page, and the notification sound is controlled by your device.</li>
        <li>Background reminders use push messages sent by the server. They work only if the administrator has set them up and you turned them on for this device. They are best-effort: the device must be on and online, and they never play a custom sound.</li>
        <li>On iPhone and iPad, notifications work only after you add CodeNexa to your Home Screen.</li>
        <li>Times use this device's clock and time zone ({zone() || 'unknown'}).</li></ul></details></section>

    <form className="card setting" onSubmit={changePassword} noValidate><h2>Change password</h2>
      <Field id="current" label="Current password" type="password" autoComplete="current-password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} error={pwErr.current} />
      <Field id="password" label="New password" type="password" autoComplete="new-password" value={pw.password} onChange={e => setPw({ ...pw, password: e.target.value })} error={pwErr.password} hint="At least 8 characters, with a letter and a number" />
      <Field id="confirm" label="Confirm new password" type="password" autoComplete="new-password" value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} error={pwErr.confirm} />
      <button className="btn btn-primary" disabled={busy === 'pw'}>{busy === 'pw' ? 'Saving…' : 'Change password'}</button><Msg m={pwMsg} /></form>
  </div></div>)
}

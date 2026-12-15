import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'

const surfaces = [
  { id: 'walls', label: 'Стены' },
  { id: 'floor', label: 'Пол' },
  { id: 'sofa', label: 'Диван' },
]

const colorSets = {
  walls: ['#e9dfd0', '#cbd2c2', '#d1d2cf', '#c98362'],
  floor: ['#b88d65', '#aa8967', '#8f8174', '#d0b998'],
  sofa: ['#667563', '#9b725e', '#5d6c70', '#b69b76'],
}

const serviceSections = [
  { number: '01', title: 'Подготовка и демонтаж', text: 'Обмеры, план работ, защита общих зон, демонтаж старой отделки и вывоз строительного мусора по согласованному плану.' },
  { number: '02', title: 'Черновые работы', text: 'Выравнивание поверхностей, перегородки, стяжка и подготовка основания под выбранные материалы.' },
  { number: '03', title: 'Инженерные системы', text: 'Электрика, сантехника и вентиляция с привязкой к расстановке мебели и бытовой техники.' },
  { number: '04', title: 'Чистовая отделка', text: 'Покраска, плитка, напольные покрытия, двери, свет и аккуратная установка финишных элементов.' },
  { number: '05', title: 'Комплектация', text: 'Подбор и заказ согласованных материалов, контроль доставок и сверка количества по этапам.' },
  { number: '06', title: 'Приёмка результата', text: 'Совместный осмотр по помещениям, список замечаний и передача рекомендаций по уходу за отделкой.' },
]

const packages = [
  { label: 'ОБНОВИТЬ', title: 'Косметический', text: 'Для квартиры, которой нужна свежая отделка без полной перестройки инженерии.', includes: ['подготовка стен и потолков', 'покраска или обои', 'замена напольного покрытия'] },
  { label: 'ПЕРЕСОБРАТЬ', title: 'Капитальный', text: 'Для помещений, где важно обновить основание и скрытые коммуникации.', includes: ['демонтаж и черновые работы', 'электрика и сантехника', 'чистовая отделка'] },
  { label: 'С НУЛЯ ДО ФИНИША', title: 'Под ключ', text: 'Для тех, кто хочет вести проект по единому плану от замера до приёмки.', includes: ['проектная подготовка', 'смета и график работ', 'комплектация и контроль этапов'] },
]

const steps = [
  ['01', 'Знакомство и замер', 'Уточняем задачу, смотрим состояние квартиры, фиксируем пожелания и ограничения.'],
  ['02', 'План и смета', 'Согласуем состав работ, материалы, последовательность и бюджет до начала ремонта.'],
  ['03', 'Подготовка объекта', 'Уточняем доступы, защищаем общие зоны и готовим площадку к работам.'],
  ['04', 'Работа по этапам', 'Показываем ход работ, согласуем изменения и отмечаем готовность каждого этапа.'],
  ['05', 'Осмотр и передача', 'Проверяем помещения по списку и передаём рекомендации по эксплуатации.'],
]

const faq = [
  ['С чего начинается расчёт?', 'С осмотра квартиры и списка пожеланий. После этого можно определить состав работ, материалы и подготовить смету.'],
  ['Можно ли делать ремонт по комнатам?', 'Да. Последовательность зависит от того, живёте ли вы в квартире, от доступа к коммуникациям и от выбранного объёма работ.'],
  ['Кто закупает материалы?', 'Это согласуется до старта. Можно включить подбор и закупки в план проекта либо использовать материалы, выбранные заказчиком.'],
  ['Как согласуются изменения?', 'Изменение фиксируется отдельно: что меняется, как это влияет на стоимость и график, и только после согласования добавляется в план.'],
  ['Когда известна итоговая стоимость?', 'После уточнения состояния объекта, объёма работ и спецификации материалов. Предварительный ориентир не заменяет смету.'],
]

function Plant() {
  const leaves = useRef()
  useFrame(({ clock }) => {
    if (leaves.current) leaves.current.rotation.z = Math.sin(clock.elapsedTime * 0.45) * 0.018
  })
  return (
    <group position={[-2.05, 0, -1.35]}>
      <mesh position={[0, 0.18, 0]} castShadow><cylinderGeometry args={[0.23, 0.3, 0.36, 24]} /><meshStandardMaterial color="#9b7258" roughness={0.78} /></mesh>
      <group ref={leaves} position={[0, 0.38, 0]}>
        {[[0,0.54,0,0.08,0.67,0.08],[-0.28,0.5,0.04,0.48,0.2,0.09],[0.26,0.58,0,0.46,0.22,0.09],[-0.17,0.83,-0.02,0.4,0.18,0.08],[0.16,0.92,0.02,0.38,0.18,0.08],[0,1.12,0,0.34,0.16,0.08]].map(([x,y,z,sx,sy,sz], index) => (
          <mesh key={index} position={[x,y,z]} scale={[sx,sy,sz]} rotation={[0,0,x < 0 ? 0.35 : -0.35]} castShadow><sphereGeometry args={[1,16,12]} /><meshStandardMaterial color={index % 2 ? '#82917a' : '#687b67'} roughness={0.82} /></mesh>
        ))}
      </group>
    </group>
  )
}

function surfaceEvents(surface, onSelect) {
  return {
    onClick: (event) => { event.stopPropagation(); onSelect(surface) },
    onPointerOver: () => { document.body.style.cursor = 'pointer' },
    onPointerOut: () => { document.body.style.cursor = 'auto' },
  }
}

function Room({ colors, lightMode, onSelectSurface }) {
  const evening = lightMode === 'evening'
  return (
    <>
      <color attach="background" args={[evening ? '#25262b' : '#e9e3d8']} />
      <ambientLight intensity={evening ? 0.55 : 1.05} />
      <directionalLight position={[3,6,4]} intensity={evening ? 1.15 : 2.1} color={evening ? '#ffd0a1' : '#fff1db'} castShadow shadow-mapSize={[1024,1024]} />
      <pointLight position={[-1,2.4,0]} intensity={evening ? 14 : 4} color={evening ? '#f5ad79' : '#fff0d2'} distance={6} />
      <mesh position={[0,-0.08,0]} receiveShadow onClick={surfaceEvents('floor', onSelectSurface).onClick} onPointerOver={surfaceEvents('floor', onSelectSurface).onPointerOver} onPointerOut={surfaceEvents('floor', onSelectSurface).onPointerOut}>
        <boxGeometry args={[5.2,0.16,4.3]} /><meshStandardMaterial color={colors.floor} roughness={0.72} />
      </mesh>
      <mesh position={[0,1.48,-2.08]} receiveShadow {...surfaceEvents('walls', onSelectSurface)}>
        <boxGeometry args={[5.2,3.12,0.12]} /><meshStandardMaterial color={colors.walls} roughness={0.92} />
      </mesh>
      <mesh position={[-2.55,1.48,0.05]} rotation={[0,Math.PI/2,0]} receiveShadow {...surfaceEvents('walls', onSelectSurface)}>
        <boxGeometry args={[4.2,3.12,0.12]} /><meshStandardMaterial color={colors.walls} roughness={0.94} />
      </mesh>
      <mesh position={[1.18,1.72,-1.99]}><boxGeometry args={[1.45,1.22,0.07]} /><meshStandardMaterial color="#f8f6ef" roughness={0.3} /></mesh>
      <mesh position={[1.18,1.72,-1.94]}><boxGeometry args={[1.27,1.04,0.025]} /><meshStandardMaterial color={evening ? '#6d7f82' : '#aac4c5'} emissive={evening ? '#9a6f52' : '#9fbec2'} emissiveIntensity={evening ? 0.34 : 0.16} roughness={0.25} /></mesh>
      <mesh position={[1.18,1.72,-1.91]}><boxGeometry args={[0.035,1.08,0.035]} /><meshStandardMaterial color="#f7f3eb" /></mesh>
      <mesh position={[1.18,1.72,-1.9]}><boxGeometry args={[1.3,0.035,0.035]} /><meshStandardMaterial color="#f7f3eb" /></mesh>
      <group position={[-0.48,0,-0.87]} {...surfaceEvents('sofa', onSelectSurface)}>
        <mesh position={[0,0.28,0]} castShadow><boxGeometry args={[1.88,0.46,0.82]} /><meshStandardMaterial color={colors.sofa} roughness={0.88} /></mesh>
        <mesh position={[0,0.73,-0.28]} castShadow><boxGeometry args={[1.88,0.72,0.22]} /><meshStandardMaterial color={colors.sofa} roughness={0.9} /></mesh>
        {[-0.72,0.72].map((x) => <mesh key={x} position={[x,0.47,0.02]} castShadow><boxGeometry args={[0.36,0.54,0.82]} /><meshStandardMaterial color={colors.sofa} roughness={0.88} /></mesh>)}
        {[-0.45,0.4].map((x,index) => <mesh key={x} position={[x,0.58,0.26]} rotation={[0.08,0,index ? -0.09 : 0.08]} castShadow><boxGeometry args={[0.48,0.42,0.16]} /><meshStandardMaterial color={index ? '#d9c5a9' : '#d9d4c8'} roughness={0.95} /></mesh>)}
      </group>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0.15,0.012,0.48]} receiveShadow><planeGeometry args={[3.1,2.15]} /><meshStandardMaterial color="#ded5c7" roughness={0.98} /></mesh>
      <group position={[0.24,0,0.5]}>
        <mesh position={[0,0.38,0]} castShadow><boxGeometry args={[1.28,0.1,0.76]} /><meshStandardMaterial color="#b88d65" roughness={0.55} /></mesh>
        {[-0.48,0.48].flatMap((x) => [-0.25,0.25].map((z) => <mesh key={String(x)+String(z)} position={[x,0.2,z]} castShadow><cylinderGeometry args={[0.025,0.035,0.36,10]} /><meshStandardMaterial color="#6e5948" roughness={0.7} /></mesh>))}
      </group>
      <Plant />
      <ContactShadows position={[0,0.005,0]} opacity={0.24} blur={2.1} scale={8} far={3.5} />
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={0.72} maxPolarAngle={1.42} minAzimuthAngle={-0.8} maxAzimuthAngle={0.55} />
    </>
  )
}

function RoomPreview({ colors, lightMode, onSelectSurface }) {
  return (
    <div className="room-preview">
      <Canvas camera={{ position: [6.8,5.1,8.3], fov: 36 }} shadows dpr={[1,1.6]}>
        <Room colors={colors} lightMode={lightMode} onSelectSurface={onSelectSurface} />
      </Canvas>
      <div className="room-label"><span>ГОСТИНАЯ</span><b>24 м²</b></div>
      <div className="room-tip">Нажмите на стену, пол или диван</div>
    </div>
  )
}

function App() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('metra-theme') || 'light' } catch { return 'light' }
  })
  const [colors, setColors] = useState({ walls: '#e9dfd0', floor: '#b88d65', sofa: '#667563' })
  const [surface, setSurface] = useState('walls')
  const [lightMode, setLightMode] = useState('day')
  const currentSurface = surfaces.find((item) => item.id === surface)
  const activeColors = colorSets[surface]

  useEffect(() => {
    try { localStorage.setItem('metra-theme', theme) } catch {}
  }, [theme])

  function setSurfaceColor(color) {
    setColors((previous) => ({ ...previous, [surface]: color }))
  }

  return (
    <div className="site-shell" data-theme={theme}>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Мастерская Метра — в начало"><span className="wordmark-symbol">М</span><span>МЕТРА<small>РЕМОНТ КВАРТИР</small></span></a>
        <nav className="main-nav" aria-label="Навигация"><a href="#services">Услуги</a><a href="#process">Этапы</a><a href="#room">Конфигуратор</a><a href="#faq">FAQ</a></nav>
        <div className="header-actions"><button className="theme-toggle" type="button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему'} aria-pressed={theme === 'dark'}><span>{theme === 'light' ? '☾' : '☼'}</span><b>{theme === 'light' ? 'Тёмная' : 'Светлая'}</b></button><a className="header-cta" href="#contact">Обсудить проект <span>↗</span></a></div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span></span> МАСТЕРСКАЯ МЕТРА · РЕМОНТ КВАРТИР</div>
            <h1>Ремонт квартиры<br />с <em>понятным</em><br />планом.</h1>
            <p className="hero-lede">От первого замера до финальной приёмки: объём работ, материалы и последовательность фиксируем до старта. Вы видите, что происходит и что будет дальше.</p>
            <div className="hero-buttons"><a className="button-dark" href="#contact">Получить план работ <span>↗</span></a><a className="text-link" href="#services">Что входит в ремонт <span>↓</span></a></div>
            <div className="hero-points"><span>Смета до начала</span><span>Этапы и контроль</span><span>Подбор отделки</span></div>
          </div>
          <div className="hero-visual" id="room">
            <RoomPreview colors={colors} lightMode={lightMode} onSelectSurface={setSurface} />
            <div className="config-panel">
              <div className="config-head"><div><span className="panel-kicker">ИНТЕРАКТИВНЫЙ ЭСКИЗ</span><strong>Соберите свою палитру</strong></div><div className="light-control"><span>{lightMode === 'day' ? 'День' : 'Вечер'}</span><button type="button" className={`light-switch ${lightMode === 'evening' ? 'is-on' : ''}`} onClick={() => setLightMode(lightMode === 'day' ? 'evening' : 'day')} aria-label="Переключить свет комнаты" aria-pressed={lightMode === 'evening'}><i /></button></div></div>
              <div className="surface-row"><span>Поверхность</span><div className="surface-picks">{surfaces.map((item) => <button key={item.id} type="button" className={surface === item.id ? 'is-active' : ''} onClick={() => setSurface(item.id)} aria-pressed={surface === item.id}>{item.label}</button>)}</div></div>
              <div className="color-row"><span className="surface-current">{currentSurface.label}: <b>{colors[surface]}</b></span><div className="color-swatches">{activeColors.map((color) => <button key={color} type="button" className={`color-dot ${colors[surface] === color ? 'is-selected' : ''}`} style={{ backgroundColor: color }} onClick={() => setSurfaceColor(color)} aria-label={`Выбрать цвет ${color}`} aria-pressed={colors[surface] === color} />)}</div></div>
            </div>
            <span className="visual-index">ЭСКИЗ · 01 / 04</span>
          </div>
          <div className="hero-bottom"><span>СМЕТА ДО НАЧАЛА РАБОТ</span><i></i><span>РАБОТА ПО ЭТАПАМ</span><i></i><span>СОГЛАСОВАНИЕ ИЗМЕНЕНИЙ</span></div>
        </section>

        <section className="intro-strip"><div><span className="strip-number">01</span><strong>Понятный объём</strong><p>Сначала описываем работы и состав сметы.</p></div><div><span className="strip-number">02</span><strong>Материалы без спешки</strong><p>Сверяем отделку с задачей, уходом и бюджетом.</p></div><div><span className="strip-number">03</span><strong>Приёмка по этапам</strong><p>Проверяем важные узлы до следующего шага.</p></div></section>

        <section className="services-section" id="services">
          <div className="section-topline"><span>02 / СОСТАВ РАБОТ</span><span>ОТ ПОДГОТОВКИ ДО ФИНИШНОЙ ОТДЕЛКИ</span></div>
          <div className="section-heading"><h2>Продумываем<br /><em>весь</em> маршрут.</h2><p>Точный перечень зависит от состояния квартиры. На замере фиксируем, что нужно сделать, какие решения уже выбраны и что ещё предстоит согласовать.</p></div>
          <div className="work-grid">{serviceSections.map((item) => <article className="work-card" key={item.number}><span className="service-no">{item.number}</span><span className="work-icon" aria-hidden="true">{item.number === '01' ? '⌂' : item.number === '02' ? '▤' : item.number === '03' ? '⌁' : item.number === '04' ? '◫' : item.number === '05' ? '◇' : '✓'}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
        </section>

        <section className="estimate-section" id="estimate">
          <div className="estimate-copy"><div className="section-topline"><span>03 / СМЕТА</span><span>ПРИНЦИП РАСЧЁТА</span></div><h2>Сначала цифры.<br /><em>Потом</em> работы.</h2><p>Стоимость складывается из состояния объекта и выбранных решений. Разделяем работы и материалы, чтобы было видно, откуда берётся сумма.</p><a className="button-dark" href="#contact">Обсудить смету <span>↗</span></a></div>
          <div className="estimate-factors">{[['01','Площадь и планировка','Замеряем помещения и отмечаем особенности объекта.'],['02','Состояние основания','Проверяем стены, пол, коммуникации и объём демонтажа.'],['03','Состав работ','Фиксируем, что делаем сами и какие позиции исключаем.'],['04','Материалы и комплектация','Согласуем выбранные материалы и способ закупки.']].map(([no,title,text]) => <div className="factor" key={no}><span>{no}</span><div><strong>{title}</strong><p>{text}</p></div></div>)}</div>
        </section>

        <section className="packages-section"><div className="section-topline"><span>04 / ФОРМАТЫ</span><span>НАПРАВЛЕНИЯ ДЛЯ ОБСУЖДЕНИЯ</span></div><div className="section-heading"><h2>Выберите <em>масштаб.</em></h2><p>Это отправные точки, а не готовая смета. Состав и стоимость уточняются после осмотра квартиры.</p></div><div className="package-grid">{packages.map((item) => <article className="package-card" key={item.title}><span className="package-label">{item.label}</span><h3>{item.title}</h3><p>{item.text}</p><ul>{item.includes.map((line) => <li key={line}>{line}</li>)}</ul><a href="#contact">Обсудить формат <span>↗</span></a></article>)}</div></section>

        <section className="process-section" id="process"><div className="process-intro"><div className="section-topline light"><span>05 / ПОРЯДОК РАБОТ</span></div><h2>Каждый этап<br />на виду.</h2><p>График и точки проверки обсуждаем до начала. Если появляются дополнительные работы, сначала согласуем их влияние на смету и сроки.</p><a className="button-light" href="#contact">Запланировать замер <span>↗</span></a></div><div className="process-list">{steps.map(([no,title,text]) => <article className="process-step" key={no}><span className="step-no">{no}</span><div><h3>{title}</h3><p>{text}</p></div><span className="step-arrow">↗</span></article>)}</div></section>

        <section className="faq-section" id="faq"><div className="section-topline"><span>06 / ЧАСТЫЕ ВОПРОСЫ</span><span>ПЕРЕД ПЕРВЫМ ЗАМЕРОМ</span></div><div className="section-heading"><h2>Хорошие вопросы<br />до <em>старта.</em></h2><p>Ответы помогут подготовиться к разговору. Детали конкретного проекта обсудим после осмотра квартиры.</p></div><div className="faq-list">{faq.map(([question,answer]) => <details className="faq-item" key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></section>

        <section className="contact-section" id="contact"><div className="contact-copy"><div className="eyebrow"><span></span> СЛЕДУЮЩИЙ ШАГ</div><h2>Обсудим вашу<br /><em>квартиру?</em></h2><p>Расскажите, что хотите изменить. Подготовим вопросы для замера и предложим следующий шаг.</p><a className="button-dark" href="#company-details">Контакты компании <span>↘</span></a></div><div className="contact-card" id="company-details"><span className="panel-kicker">КОНТАКТЫ КОМПАНИИ</span><div className="contact-line"><span>Телефон</span><strong>[добавьте номер]</strong></div><div className="contact-line"><span>Город</span><strong>[добавьте город]</strong></div><div className="contact-line"><span>Мессенджер</span><strong>[добавьте ссылку]</strong></div><div className="contact-line"><span>График связи</span><strong>[добавьте часы]</strong></div><p>Перед публикацией замените поля в скобках и согласуйте формулировки с условиями компании.</p></div></section>
      </main>
      <footer className="site-footer"><a className="wordmark footer-mark" href="#top"><span className="wordmark-symbol">М</span><span>МЕТРА<small>РЕМОНТ КВАРТИР</small></span></a><span>Черновик сайта · содержание и контакты редактируются</span><a href="#top">Наверх ↑</a></footer>
      <a className="floating-contact" href="#contact"><span className="contact-spark">✳</span><span>Связаться</span><b>↗</b></a>
    </div>
  )
}

export default App


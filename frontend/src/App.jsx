import React, { useState, useRef, useEffect } from 'react'

const REGIONS = {
  '北京': ['东城区','西城区','朝阳区','海淀区','丰台区','石景山区','通州区','大兴区','顺义区','昌平区','房山区','门头沟区','怀柔区','平谷区','密云区','延庆区'],
  '上海': ['黄浦区','徐汇区','长宁区','静安区','普陀区','虹口区','杨浦区','浦东新区','闵行区','宝山区','嘉定区','金山区','松江区','青浦区','奉贤区','崇明区'],
  '天津': ['和平区','河东区','河西区','南开区','河北区','红桥区','滨海新区','东丽区','西青区','津南区','北辰区','武清区','宝坻区','宁河区','静海区','蓟州区'],
  '重庆': ['渝中区','江北区','沙坪坝区','九龙坡区','南岸区','渝北区','巴南区','万州区','涪陵区','黔江区','长寿区','江津区','合川区','永川区','南川区','綦江区','大足区','璧山区','铜梁区','潼南区','荣昌区','开州区','梁平区','武隆区'],
  '河北': ['石家庄','唐山','秦皇岛','邯郸','邢台','保定','张家口','承德','沧州','廊坊','衡水','雄安新区'],
  '山西': ['太原','大同','阳泉','长治','晋城','朔州','晋中','运城','忻州','临汾','吕梁'],
  '内蒙古': ['呼和浩特','包头','乌海','赤峰','通辽','鄂尔多斯','呼伦贝尔','巴彦淖尔','乌兰察布','兴安盟','锡林郭勒','阿拉善'],
  '辽宁': ['沈阳','大连','鞍山','抚顺','本溪','丹东','锦州','营口','阜新','辽阳','盘锦','铁岭','朝阳','葫芦岛'],
  '吉林': ['长春','吉林','四平','辽源','通化','白山','松原','白城','延边','长白山'],
  '黑龙江': ['哈尔滨','齐齐哈尔','鸡西','鹤岗','双鸭山','大庆','伊春','佳木斯','七台河','牡丹江','黑河','绥化','大兴安岭'],
  '江苏': ['南京','苏州','无锡','常州','镇江','南通','扬州','盐城','徐州','淮安','连云港','泰州','宿迁'],
  '浙江': ['杭州','宁波','温州','嘉兴','湖州','绍兴','金华','衢州','舟山','台州','丽水','义乌'],
  '安徽': ['合肥','芜湖','蚌埠','淮南','马鞍山','淮北','铜陵','安庆','黄山','滁州','阜阳','宿州','六安','亳州','池州','宣城'],
  '福建': ['福州','厦门','莆田','三明','泉州','漳州','南平','龙岩','宁德','平潭','武夷山'],
  '江西': ['南昌','景德镇','萍乡','九江','新余','鹰潭','赣州','吉安','宜春','抚州','上饶','庐山','井冈山'],
  '山东': ['济南','青岛','淄博','枣庄','东营','烟台','潍坊','济宁','泰安','威海','日照','临沂','德州','聊城','滨州','菏泽','蓬莱'],
  '河南': ['郑州','开封','洛阳','平顶山','安阳','鹤壁','新乡','焦作','濮阳','许昌','漯河','三门峡','南阳','商丘','信阳','周口','驻马店','济源'],
  '湖北': ['武汉','黄石','十堰','宜昌','襄阳','鄂州','荆门','孝感','荆州','黄冈','咸宁','随州','恩施','仙桃','神农架','武当山'],
  '湖南': ['长沙','株洲','湘潭','衡阳','邵阳','岳阳','常德','张家界','益阳','郴州','永州','怀化','娄底','湘西','凤凰','芙蓉镇'],
  '广东': ['广州','韶关','深圳','珠海','汕头','佛山','江门','湛江','茂名','肇庆','惠州','梅州','汕尾','河源','阳江','清远','东莞','中山','潮州','揭阳','云浮'],
  '广西': ['南宁','柳州','桂林','梧州','北海','防城港','钦州','贵港','玉林','百色','贺州','河池','来宾','崇左','阳朔','涠洲岛'],
  '海南': ['海口','三亚','三沙','儋州','文昌','琼海','万宁','五指山','东方','陵水','澄迈','临高','乐东','昌江','白沙','琼中'],
  '四川': ['成都','自贡','攀枝花','泸州','德阳','绵阳','广元','遂宁','内江','乐山','南充','眉山','宜宾','广安','达州','雅安','巴中','资阳','阿坝','甘孜','凉山','九寨沟','峨眉山','都江堰'],
  '贵州': ['贵阳','六盘水','遵义','安顺','毕节','铜仁','黔西南','黔东南','黔南','黄果树','荔波','镇远','西江千户苗寨'],
  '云南': ['昆明','曲靖','玉溪','保山','昭通','丽江','普洱','临沧','楚雄','红河','文山','西双版纳','大理','德宏','怒江','迪庆','香格里拉','腾冲','泸沽湖'],
  '西藏': ['拉萨','日喀则','昌都','林芝','山南','那曲','阿里','珠峰大本营'],
  '陕西': ['西安','铜川','宝鸡','咸阳','渭南','延安','汉中','榆林','安康','商洛','华山'],
  '甘肃': ['兰州','嘉峪关','金昌','白银','天水','武威','张掖','平凉','酒泉','庆阳','定西','陇南','临夏','甘南','敦煌'],
  '青海': ['西宁','海东','海北','黄南','海南','果洛','玉树','海西','格尔木','青海湖'],
  '宁夏': ['银川','石嘴山','吴忠','固原','中卫','沙坡头'],
  '新疆': ['乌鲁木齐','克拉玛依','吐鲁番','哈密','昌吉','博尔塔拉','巴音郭楞','阿克苏','克孜勒苏','喀什','和田','伊犁','塔城','阿勒泰','石河子','喀纳斯'],
  '香港': ['中西区','湾仔区','东区','南区','油尖旺区','深水埗区','九龙城区','黄大仙区','观塘区','荃湾区','屯门区','元朗区','北区','大埔区','沙田区','西贡区','离岛区'],
  '澳门': ['澳门半岛','氹仔','路环','路氹城'],
  '台湾': ['台北','新北','桃园','台中','台南','高雄','基隆','新竹','嘉义','苗栗','彰化','南投','云林','屏东','宜兰','花莲','台东','澎湖','金门'],
}

const Icon = ({ n }) => {
  const icons = { plane: '✈', train: '🚄', star: '★', medal: '🥇', pin: '📌', tip: '💡', season: '🌸', score: '⭐', noAirport: '🚫', transit: '🔄', direct: '➡' }
  return <span style={{ marginRight: 4 }}>{icons[n] || n}</span>
}


export default function App() {
  const [province, setProvince] = useState('北京')
  const [city, setCity] = useState('东城区')
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [statusText, setStatusText] = useState('')
  const chatRef = useRef(null)
  const sessionId = useRef(Date.now().toString(36))

  const location = city

  useEffect(() => { setCity(REGIONS[province]?.[0] || province) }, [province])
  useEffect(() => { chatRef.current?.scrollTo(0, chatRef.current.scrollHeight) }, [messages, statusText])

  const send = async () => {
    const pref = input.trim()
    if (!pref || loading) return
    setInput('')
    setLoading(true)
    setStatusText('')

    setMessages(prev => [...prev, { role: 'user', content: pref }])

    const resp = await fetch('/api/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preference: pref, location, session_id: sessionId.current })
    })

    const reader = resp.body.getReader()
    const decoder = new TextDecoder()
    let buf = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n')
      buf = lines.pop()
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        let data
        try { data = JSON.parse(line.slice(6)) } catch(e) { continue }

        switch (data.type) {
          case 'status':
            setStatusText(data.text)
            break
          case 'candidates':
            setMessages(prev => [...prev, { role: 'system', type: 'candidates', data: data.data }])
            break
          case 'city_analysis':
            setMessages(prev => [...prev, { role: 'system', type: 'city_card', data: data.data, progress: data.progress }])
            break
          case 'final':
            setMessages(prev => [...prev, { role: 'system', type: 'summary', data: data.summary }])
            setStatusText('')
            break
          case 'done':
            setStatusText('')
            break
        }
      }
    }
    setLoading(false)
    setStatusText('')
  }

  const renderMsg = (m, i) => {
    if (m.type === 'candidates') {
      return (
        <div key={i} style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 13, color: '#e94560', marginBottom: 8, fontWeight: 600 }}>为你推荐以下目的地</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
            {m.data.map((d, j) => (
              <div key={j} style={{
                background: 'linear-gradient(135deg, #1a1a2e, #16213e)', border: '1px solid #e9456044',
                borderRadius: 12, padding: '14px 18px'
              }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#e94560', marginBottom: 4 }}>{d.city}</div>
                <div style={{ fontSize: 12, color: '#aaa' }}>{d.highlight}</div>
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (m.type === 'city_card') {
      const d = m.data
      const noAirport = d.has_airport === false
      const flightTransit = d.flight_route && d.flight_route.includes('中转')
      const trainTransit = d.train_route && d.train_route.includes('中转')
      return (
        <div key={i} style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 11, color: '#555', marginBottom: 4 }}>{m.progress} 核查完成</div>
          <div style={{
            maxWidth: '88%', borderRadius: 14, padding: '14px 18px',
            background: '#16213e', color: '#ddd', fontSize: 13, lineHeight: 1.6,
            border: '1px solid #27ae6033'
          }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#27ae60', marginBottom: 4 }}>
              <Icon n="pin" />{d.city} <span style={{ fontSize: 12, color: '#f0c040' }}><Icon n="star" />{d.score}/10</span>
            </div>
            <div style={{ color: '#f0c040', marginBottom: 6, fontSize: 12 }}>{d.highlight}</div>
            <div style={{ fontSize: 12, color: '#bbb', marginBottom: 6 }}>{d.review_summary}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 11 }}>
              <div style={{ color: noAirport ? '#e94560' : flightTransit ? '#f0c040' : '#27ae60' }}>
                <Icon n={noAirport ? 'noAirport' : flightTransit ? 'transit' : 'plane'} />
                {d.flight_route}
              </div>
              <div style={{ color: trainTransit ? '#f0c040' : '#27ae60' }}>
                <Icon n={trainTransit ? 'transit' : 'train'} />
                {d.train_route}
              </div>
              <div style={{ color: '#888', marginTop: 2 }}>
                <Icon n="season" />{d.best_season} · <Icon n="tip" />{d.tips}
              </div>
            </div>
          </div>
        </div>
      )
    }

    if (m.type === 'summary') {
      const s = m.data
      const topScore = Math.max(...(s.cities || []).map(c => c.score || 0))
      return (
        <div key={i} style={{ marginBottom: 16 }}>
          {/* 顶部首选横幅 */}
          <div style={{
            background: 'linear-gradient(135deg, #e9456022, #e9456008)',
            border: '1px solid #e9456044', borderRadius: 16, padding: '16px 20px', marginBottom: 16,
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 13, color: '#888', marginBottom: 4 }}>{s.opening}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#e94560', marginBottom: 2 }}>
              <Icon n="medal" />{s.top_pick}
            </div>
            <div style={{ fontSize: 13, color: '#f0c040' }}>{s.top_reason}</div>
          </div>

          {/* 城市对比卡片 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12, marginBottom: 16 }}>
            {(s.cities || []).map((c, j) => {
              const isTop = c.score === topScore
              const noAirport = c.flight && c.flight.includes('无机场')
              const flightNeedTransit = c.flight && c.flight.includes('中转')
              const trainNeedTransit = c.train && c.train.includes('中转')
              return (
                <div key={j} style={{
                  background: isTop ? 'linear-gradient(135deg, #1a1a2e, #16213e)' : '#16213e',
                  border: isTop ? '2px solid #e94560' : '1px solid #ffffff11',
                  borderRadius: 14, padding: '14px 16px',
                  position: 'relative', overflow: 'hidden'
                }}>
                  {isTop && <div style={{
                    position: 'absolute', top: 8, right: 8,
                    background: '#e94560', color: '#fff', fontSize: 10,
                    padding: '2px 8px', borderRadius: 10, fontWeight: 600
                  }}>RECOMMENDED</div>}
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#eee', marginBottom: 2 }}>
                    {c.city}
                    <span style={{ marginLeft: 8, fontSize: 12, color: '#f0c040' }}>
                      {'★'.repeat(Math.round(c.score / 2))} {c.score}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: '#f0c040', marginBottom: 10 }}>{c.highlight}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 11 }}>
                    <div style={{ color: noAirport ? '#e94560' : flightNeedTransit ? '#f0c040' : '#27ae60' }}>
                      <Icon n={noAirport ? 'noAirport' : flightNeedTransit ? 'transit' : 'plane'} />{c.flight}
                    </div>
                    <div style={{ color: trainNeedTransit ? '#f0c040' : '#27ae60' }}>
                      <Icon n={trainNeedTransit ? 'transit' : 'train'} />{c.train}
                    </div>
                    <div style={{ color: '#888', marginTop: 4, display: 'flex', gap: 12 }}>
                      <span><Icon n="season" />{c.season}</span>
                      <span><Icon n="tip" />{c.tip}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* 收尾 */}
          <div style={{
            textAlign: 'center', padding: '12px 20px',
            background: '#1a1a2e', borderRadius: 12, border: '1px solid #ffffff11'
          }}>
            <span style={{ color: '#aaa', fontSize: 13 }}>{s.closing}</span>
          </div>
        </div>
      )
    }

    if (m.content) {
      return (
        <div key={i} style={{ marginBottom: 16, display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
          <div style={{
            maxWidth: '80%', padding: '12px 16px', borderRadius: 12,
            background: m.role === 'user' ? '#e94560' : '#16213e',
            color: m.role === 'user' ? '#fff' : '#ddd', fontSize: 14
          }}>
            {m.content}
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'system-ui, sans-serif' }}>
      {/* 左侧栏 */}
      <div style={{ width: 240, background: '#1a1a2e', color: '#eee', padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: 16, color: '#e94560' }}>旅游规划助手</h3>
        <label style={{ fontSize: 13, color: '#999' }}>出发省份</label>
        <select value={province} onChange={e => setProvince(e.target.value)}
          style={{ padding: 8, borderRadius: 6, border: '1px solid #333', background: '#16213e', color: '#eee', fontSize: 13 }}>
          {Object.keys(REGIONS).map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <label style={{ fontSize: 13, color: '#999' }}>出发城市</label>
        <select value={city} onChange={e => setCity(e.target.value)}
          style={{ padding: 8, borderRadius: 6, border: '1px solid #333', background: '#16213e', color: '#eee', fontSize: 13 }}>
          {(REGIONS[province] || []).map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div style={{ marginTop: 'auto', fontSize: 11, color: '#555' }}>Session: {sessionId.current}</div>
      </div>

      {/* 对话区 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0f0f23' }}>
        <div ref={chatRef} style={{ flex: 1, overflow: 'auto', padding: 24 }}>
          {messages.length === 0 && (
            <div style={{ color: '#666', textAlign: 'center', marginTop: '30vh' }}>
              <h2 style={{ color: '#aaa', marginBottom: 8 }}>你想去哪里旅行？</h2>
              <p>选择出发城市，输入旅行偏好</p>
            </div>
          )}
          {messages.map(renderMsg)}
        </div>
        {statusText && (
          <div style={{ padding: '6px 24px', fontSize: 12, color: '#e94560', background: '#1a1a2e' }}>{statusText}</div>
        )}
        <div style={{ padding: 16, display: 'flex', gap: 10, borderTop: '1px solid #1a1a2e' }}>
          <input value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="描述你的旅行偏好..."
            disabled={loading}
            style={{ flex: 1, padding: '10px 16px', borderRadius: 8, border: '1px solid #333',
              background: '#1a1a2e', color: '#eee', fontSize: 14, outline: 'none' }} />
          <button onClick={send} disabled={loading}
            style={{ padding: '10px 24px', borderRadius: 8, border: 'none',
              background: loading ? '#666' : '#e94560', color: '#fff',
              fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? '规划中...' : '发送'}
          </button>
        </div>
      </div>
    </div>
  )
}

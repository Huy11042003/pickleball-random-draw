import { FormEvent, useEffect, useState } from 'react';

type EventData = { id:string; name:string; region:string; category:string; maxPairRating:number };
type Player = { id:string; fullName:string; code:string; rating:number; seedGroup:'A'|'B'; drawn:boolean };
type Pair = { id:string; sequence:number; totalRating:number; participantA:Player; participantB:Player };

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
const REGIONS = ['HCM', 'Hà Nội', 'Đà Nẵng'] as const;
const CATEGORIES = ['Nam-Nam', 'Nam-Nữ', 'Nữ-Nữ'] as const;

export default function App() {
  const [events,setEvents]=useState<EventData[]>([]);
  const [eventId,setEventId]=useState('');
  const [players,setPlayers]=useState<Player[]>([]);
  const [pairs,setPairs]=useState<Pair[]>([]);
  const [current,setCurrent]=useState<Pair|null>(null);
  const [spinning,setSpinning]=useState(false);
  const [message,setMessage]=useState('');
  const [showCreateForm,setShowCreateForm]=useState(false);
  const [creating,setCreating]=useState(false);
  const [createForm,setCreateForm]=useState({
    region:'HCM',
    category:'Nam-Nam',
    maxPairRating:5.3,
  });

  const selected=events.find(e=>e.id===eventId);
  const refresh=async(id=eventId)=>{
    if(!id)return;
    setPlayers(await (await fetch(`${API}/events/${id}/participants`)).json());
    setPairs(await (await fetch(`${API}/events/${id}/draws`)).json());
  };

  useEffect(()=>{fetch(`${API}/events`).then(r=>r.json()).then(setEvents)},[]);
  useEffect(()=>{refresh()},[eventId]);

  async function createEvent(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    setCreating(true);
    setMessage('');

    const name=`${createForm.region} - ${createForm.category}`;
    const response=await fetch(`${API}/events`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...createForm,name}),
    });
    const data=await response.json();
    setCreating(false);

    if(!response.ok){
      setMessage(Array.isArray(data.message)?data.message.join(', '):data.message);
      return;
    }

    setEvents(items=>[data,...items]);
    setEventId(data.id);
    setShowCreateForm(false);
    setMessage(`Đã tạo đợt ${name}`);
  }

  async function upload(file:File){
    const fd=new FormData();
    fd.append('file',file);
    const r=await fetch(`${API}/events/${eventId}/participants/upload`,{method:'POST',body:fd});
    const data=await r.json();
    if(!r.ok){setMessage(data.message);return;}
    setMessage(`Đã nhập ${data.total} VĐV`);
    await refresh();
  }

  async function draw(){
    setMessage('');
    setSpinning(true);
    setCurrent(null);
    await new Promise(r=>setTimeout(r,1800));
    const res=await fetch(`${API}/events/${eventId}/draws/next`,{method:'POST'});
    const data=await res.json();
    setSpinning(false);
    if(!res.ok){setMessage(data.message);return;}
    setCurrent(data);
    await refresh();
  }

  async function reset(){
    if(!confirm('Xóa toàn bộ kết quả và quay lại từ đầu?'))return;
    await fetch(`${API}/events/${eventId}/draws/reset`,{method:'POST'});
    setCurrent(null);
    await refresh();
  }

  async function deleteEvent(){
    if(!eventId)return;
    const eventToDelete=events.find(item=>item.id===eventId);
    const confirmed=confirm(
      `Bạn có chắc muốn xóa đợt ${eventToDelete?.name ?? ''}?\n\nDanh sách VĐV và toàn bộ kết quả ghép cặp cũng sẽ bị xóa.`
    );
    if(!confirmed)return;

    setMessage('');
    const response=await fetch(`${API}/events/${eventId}`,{method:'DELETE'});
    const data=await response.json().catch(()=>({}));

    if(!response.ok){
      setMessage(Array.isArray(data.message)?data.message.join(', '):(data.message ?? 'Không thể xóa đợt bốc thăm'));
      return;
    }

    setEvents(items=>items.filter(item=>item.id!==eventId));
    setEventId('');
    setPlayers([]);
    setPairs([]);
    setCurrent(null);
    setMessage(data.message ?? 'Đã xóa đợt bốc thăm');
  }

  const remainingA=players.filter(p=>p.seedGroup==='A'&&!p.drawn);
  const remainingB=players.filter(p=>p.seedGroup==='B'&&!p.drawn);

  return <main>
    <header>
      <div><h1>BỐC THĂM GHÉP CẶP</h1><p>Ghép ngẫu nhiên Trình A với Trình B, kiểm soát tổng trình tối đa</p></div>
      <button onClick={()=>setShowCreateForm(value=>!value)}>{showCreateForm?'Đóng form':'+ Tạo đợt'}</button>
    </header>

    {showCreateForm&&<section className="create-panel">
      <div className="create-panel-title">
        <div><h2>Tạo đợt bốc thăm</h2><p>Chọn khu vực và thể thức thi đấu.</p></div>
      </div>
      <form className="create-form" onSubmit={createEvent}>
        <label>
          <span>Khu vực</span>
          <select value={createForm.region} onChange={e=>setCreateForm(form=>({...form,region:e.target.value}))}>
            {REGIONS.map(region=><option key={region} value={region}>{region}</option>)}
          </select>
        </label>
        <label>
          <span>Thể thức</span>
          <select value={createForm.category} onChange={e=>setCreateForm(form=>({...form,category:e.target.value}))}>
            {CATEGORIES.map(category=><option key={category} value={category}>{category}</option>)}
          </select>
        </label>
        <label>
          <span>Tổng trình tối đa</span>
          <input type="number" min="0" step="0.05" value={createForm.maxPairRating}
            onChange={e=>setCreateForm(form=>({...form,maxPairRating:Number(e.target.value)}))}/>
        </label>
        <div className="create-preview">
          <span>Tên đợt sẽ tạo</span>
          <strong>{createForm.region} - {createForm.category}</strong>
        </div>
        <button className="create-submit" type="submit" disabled={creating}>{creating?'Đang tạo...':'Tạo đợt bốc thăm'}</button>
      </form>
    </section>}

    <section className="toolbar">
      <select value={eventId} onChange={e=>setEventId(e.target.value)}>
        <option value="">Chọn đợt bốc thăm</option>
        {events.map(e=><option key={e.id} value={e.id}>{e.region} — {e.category}</option>)}
      </select>
      {eventId&&<label className="upload">Upload Excel<input type="file" accept=".xlsx,.xls" hidden onChange={e=>e.target.files?.[0]&&upload(e.target.files[0])}/></label>}
      {eventId&&<button className="danger" onClick={reset}>Quay lại từ đầu</button>}
      {eventId&&<button className="delete-event" onClick={deleteEvent}>Xóa đợt</button>}
    </section>

    {message&&<p className="message">{message}</p>}
    {selected&&<section className="summary"><b>{selected.name}</b><span>{selected.region}</span><span>{selected.category}</span><span>Giới hạn: {selected.maxPairRating}</span></section>}

    {eventId&&<>
      <section className="draw-layout">

        <PlayerList
          title="NHÓM A"
          players={players.filter(p=>p.seedGroup==='A')}
        />

        <section className="center-panel">

          <section className="wheels">
            <Wheel
              title="VÒNG QUAY TRÌNH A"
              players={remainingA}
              spinning={spinning}
              winner={current?.participantA}
            />

            <div className="plus">+</div>

            <Wheel
              title="VÒNG QUAY TRÌNH B"
              players={remainingB}
              spinning={spinning}
              winner={current?.participantB}
            />
          </section>

          <div className="actions">
            <button
              className="draw"
              disabled={spinning||!remainingA.length}
              onClick={draw}
            >
              {spinning
                ? 'ĐANG QUAY...'
                : 'QUAY CẶP TIẾP THEO'}
            </button>
          </div>

          {current && (
            <section className="winner">
              <h2>Cặp số {current.sequence}</h2>

              <div>
                {current.participantA.fullName}
                <small> ({current.participantA.rating})</small>
              </div>

              <strong>&</strong>

              <div>
                {current.participantB.fullName}
                <small> ({current.participantB.rating})</small>
              </div>

              <p>
                Tổng trình: <b>{current.totalRating}</b>
              </p>
            </section>
          )}

        </section>

        <PlayerList
          title="NHÓM B"
          players={players.filter(p=>p.seedGroup==='B')}
        />

      </section>
      <section className="results"><h2>Kết quả ghép cặp ({pairs.length})</h2><table><thead><tr><th>#</th><th>Trình A</th><th>Điểm</th><th>Trình B</th><th>Điểm</th><th>Tổng</th></tr></thead><tbody>{pairs.map(p=><tr key={p.id}><td>{p.sequence}</td><td>{p.participantA.fullName}</td><td>{p.participantA.rating}</td><td>{p.participantB.fullName}</td><td>{p.participantB.rating}</td><td>{p.totalRating}</td></tr>)}</tbody></table></section>
    </>}
  </main>
}

function Wheel({title,players,spinning,winner}:{title:string;players:Player[];spinning:boolean;winner?:Player}){
  return <div className="wheel-card"><h3>{title}</h3><div className={`wheel ${spinning?'spin':''}`}><div>{winner&&!spinning?winner.fullName:spinning?'?':players.length}</div><small>{winner&&!spinning?`Điểm trình ${winner.rating}`:'VĐV còn lại'}</small></div></div>
}

function PlayerList({title,players}:{title:string;players:Player[]}){
  return <aside className="player-list">
    <div className="player-list-header">
      <h3>{title}</h3>
      <span>{players.length} VĐV</span>
    </div>
    <div className="player-list-body">
      {players.length===0&&<p className="player-list-empty">Chưa có dữ liệu</p>}
      {players.map((player,index)=><div className={`player-row ${player.drawn?'drawn':''}`} key={player.id}>
        <span className="player-index">{index+1}</span>
        <div className="player-info">
          <strong>{player.fullName}</strong>
          <small>{player.code}</small>
        </div>
        <span className="player-rating">{player.rating}</span>
      </div>)}
    </div>
  </aside>
}

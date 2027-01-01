import PetCharacter from './PetCharacter';
import ProgressBar from './ProgressBar';

export default function PetCard({
  name,
  species,
  variant,
  accessory,
  encouragement,
  level,
  stage,
  stageIndex,
  xpProgress,
  reaction,
  reactionKey,
  mood = reaction,
  resting = false,
  affection = 0,
  happiness = 65,
  feedback,
  activeAction = '',
  onOpen,
  onInteract,
  roomTheme = 'moss',
}) {
  const moods = {
    idle: 'Rauhallinen',
    happy: 'Iloinen',
    excited: 'Innostunut',
    curious: 'Utelias',
    sleepy: 'Levollinen',
    playful: 'Leikkisä',
    eating: 'Nautiskelee',
    celebrate: 'Ylpeä sinusta',
    proud: 'Ylpeä',
    relaxed: 'Rento',
  };

  return (
    <div className={`pet-card pet-room-${roomTheme}`}>
      <div className="pet-spark" aria-hidden="true">✦　✧　✦</div>
      <div className="pet-art">
        <PetCharacter key={reactionKey} species={species} variant={variant} reaction={reaction} stage={stageIndex} />
        {feedback && <span className="pet-feedback" key={feedback.id} role="status" aria-live="polite">{feedback.message}</span>}
      </div>
      {accessory && <span className="pet-accessory" aria-label="Equipped accessory">{accessory}</span>}
      <div className="pet-name">{name}</div>
      <div className="pet-stage">{stage} · TASO {level}</div>
      <span className={`pet-mood pet-mood-${mood}`}>{moods[mood] || moods.idle}</span>
      <ProgressBar value={xpProgress} label={`${xpProgress}% to next level`} />
      <small>{xpProgress}/100 XP seuraavaan tasoon</small>
      <p>“{encouragement}”</p>
      {onOpen && <button className="pet-open" onClick={onOpen}>Avaa lemmikin sivu <span>↗</span></button>}
      {onInteract && <>
        <div className="pet-bond-meters">
          <label><span>Kiintymys</span><strong>{affection}%</strong><i role="progressbar" aria-label="Lemmikin kiintymys" aria-valuemin="0" aria-valuemax="100" aria-valuenow={affection}><b style={{width:`${affection}%`}}/></i></label>
          <label><span>Hyvä mieli</span><strong>{happiness}%</strong><i role="progressbar" aria-label="Lemmikin hyvä mieli" aria-valuemin="0" aria-valuemax="100" aria-valuenow={happiness}><b style={{width:`${happiness}%`}}/></i></label>
        </div>
        <div className="pet-interactions">
          {[['pet','Silitä'],['explore','Tutki'],['play','Leiki'],['rest',resting?'Herätä':'Lepää']].map(([action,label])=><button type="button" key={action} className={`${activeAction===action?'active':''} ${action==='rest'&&resting?'resting':''}`} aria-pressed={activeAction===action||(action==='rest'&&resting)} disabled={resting&&action!=='rest'} onClick={()=>onInteract(action)}>{label}</button>)}
        </div>
      </>}
    </div>
  );
}

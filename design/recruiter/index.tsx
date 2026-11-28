import {Stage, Window, Row, Text, Bar} from '../../kit'
import './card.css'
export default function Recruiter(){
 return <Stage width={500} height={332} compact={{below:420,width:358,height:332}} className="sc-card recruiter">{()=> <>
 <Window title="Кабинет рекрутера" lights="grey" className="sc-window">
 <div className="sc-main"><div className="caseName">VTB API Hackathon 2025</div><div className="person">Марк Поздников</div>
 <Row pad={0} className="sc-row" title={<Text>Материалы участника</Text>} />
 <Row pad={0} selected className="sc-row selected" title={<Text>Ответы на тест</Text>} />
 {[90,155].map(w=><Row key={w} pad={0} className="sc-row" title={<Bar w={w}/>} />)}</div></Window>
 <div className="sc-detail"><div className="caption">На скрининге</div><strong>За какую часть синхронизации вы отвечали лично?</strong></div>
 </>}</Stage>
}

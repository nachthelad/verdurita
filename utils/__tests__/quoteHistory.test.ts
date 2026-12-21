import {recentHistory,series} from "../quoteHistory"
const day="2026-04-07"
const points=recentHistory(["05","03","03","07","06"].map((d,i)=>({casa:"blue",fecha:"2026-04-"+d,venta:[20,10,15,40,0][i]})),day).blue
it("orders unique past quotes, ignores zero and uses the live sale for today",()=>{
expect(series(points,30,7,day).map(p=>p.venta)).toEqual([15,20,30])
})
it("hides charts when the current quote or recent history is missing",()=>{
expect(series(points,undefined,7,day)).toEqual([])
expect(series(points,30,365,"2026-04-15")).toEqual([])
expect(series(points.slice(1),30,7,day)).toEqual([])
})

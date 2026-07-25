import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import axios from 'axios'



export function attemps_number(result){
    return result.filter(r=> r !== undefined).length;
}

export function earnp_number(result,answer,point){
    return result.map((element, i) => answer[i] === element).filter(i => i).map(i=>point).reduce((prev,curr)=> prev + curr,0);
}

export function flagresult(TotalPoints, earnpoints){
    return (TotalPoints*50/100) <  earnpoints
}

export function CheckUserExist({children}){
    const auth = useSelector(state => state.result.userId)
    return auth ? children : <Navigate to={'/'} replace={true}></Navigate>
}

export async function getserverData(url ,callback) {
    const data = await(await axios.get(url))?.data;
    return callback ? callback(data) : data;
}


export async function postserverData(url ,result , callback) {
    const data = await(await axios.get(url , result))?.data;
    return callback ? callback(data) : data;
}

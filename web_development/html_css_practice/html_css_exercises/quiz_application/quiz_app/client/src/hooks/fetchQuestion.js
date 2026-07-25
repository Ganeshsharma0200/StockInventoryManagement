import { useEffect, useState } from "react"
import { useDispatch } from "react-redux";
import data , {answer} from "../database/data"
import * as Action from '../redux/question.reducer'
// import { PushAnswer } from "./setResult";


/**fetch question hook to fetch api data set value to store */
export const useFetchQuestion = () => {
    const dispatch = useDispatch();
    
    const [getData, setGetData]=useState({ Loading : false, apidata : [] , serverError : null})
    useEffect(()=>{
        setGetData(prev=>({...prev, isLoading : true}));

        (async () => {
            try {
                let question =await data;

                if(question.length>0){
                    setGetData(prev=>({...prev, isLoading : false}));
                    setGetData(prev=>({...prev, apidata : {question , answer}}));
                    dispatch(Action.startExamAction({question , answer}))
                }
                else{
                    throw new Error('No Quesion is found')
                }
            }
            catch (error) {
                setGetData(prev=>({...prev, isLoading : false}));
                setGetData(prev=>({...prev, serverError : false}));
            }
        })();
    },[dispatch]);

    return [getData, setGetData];
}


export const moveNextQuestion =() =>async(dispatch)=>{
    try{
        dispatch(Action.moveNextAction());
    }catch(error){
        console.log(error)
    }
}

export const movePrevQuestion =() =>async(dispatch)=>{
    try{
        dispatch(Action.movePrevAction());
    }catch(error){
        console.log(error)
    }
}
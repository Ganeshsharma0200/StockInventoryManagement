import React, { useEffect, useState } from 'react';
import Question from './Questions'
import {useSelector ,useDispatch} from 'react-redux'
import { moveNextQuestion ,movePrevQuestion } from '../hooks/fetchQuestion';
import { PushAnswer } from '../hooks/setResult';
import {Navigate} from 'react-router-dom'
import '../style/quiz.css'
export default function Quiz() {
    const [check, setChecked] = useState(undefined)
    
    const result =useSelector(state => state.result.result);
    const {queue,trace} = useSelector (state => state.question)
    const dispatch = useDispatch()
    useEffect(()=>{
        console.log(result)
    })
    
    
    function onNext(){
        console.log('next')
        if(trace < queue.length){
            dispatch(moveNextQuestion());
            
            if(result.length<=trace){
                dispatch(PushAnswer(check))
            }
        }
        setChecked(undefined)
    }
    function onPrev(){
        console.log('prev')
        if(trace>0){
            dispatch(movePrevQuestion(1));
        }

    }
    function onChecked(check){
        console.log(check)
        setChecked(check)
    }

    if(result.length && result.length>=queue.length){
        return <Navigate to={`/result`} replace = {true}></Navigate>
    }


    return (
        <div className='container quiz-container'>
            <h1 className='title text-light'>QUIZZES</h1>
            {/* display quesion*/}
            <Question className='quest' onChecked ={onChecked}></Question>

            <div className='grid'>
                {trace>0 ?<button className='prev' onClick={onPrev}>Prev</button> : <div></div>}
                <button className='next' onClick={onNext}>next</button>
            </div>
        </div>
    )
}
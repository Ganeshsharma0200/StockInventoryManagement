import React, { useRef } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import '../style/main.css'
import { setUserId } from '../redux/result_reducer';

export default function Main() {
    const inputRef = useRef(null)
    const dispatch = useDispatch()
    function startQuiz(){
        if(inputRef.current?.value)
            dispatch(setUserId(inputRef.current?.value))
    }
    return (
        <div className='container'>
            <h1 className='title'>QUIZZES</h1>
            <ol className='rules'>
                <li>You will be asked 10 questions one after another.</li>
                <li>10 points are awarded for the correct answer.</li>
                <li>Each question has four options. You can choose only one option.</li>
                <li>You can review and change answers before the quiz finishes.</li>
                <li>The result will be declared at the end of the quiz.</li>
            </ol>
            <form id='form'>
                <input ref={inputRef} type='text' className='username-input' placeholder='Username' />
            </form>
            <div className='start'>
                <Link className='btn' to={`quiz`} onClick={startQuiz}>Start quiz</Link>
            </div>
        </div>
    )
}
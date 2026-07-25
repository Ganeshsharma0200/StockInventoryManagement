import React, { useEffect } from 'react';
import '../style/result.css'
import { Link } from 'react-router-dom';
import ResultTable from './resultTable';
import { useDispatch, useSelector } from 'react-redux';
import { resetAllAction } from '../redux/question.reducer';
import { resetResultAction } from '../redux/result_reducer'
import { attemps_number, CheckUserExist, earnp_number, flagresult } from '../helper/helper';


export default function Result() {

    const dispatch = useDispatch()
    const { question: { queue, answer }, result: { result, userId } } = useSelector(state => state)

    useEffect(() => {
        console.log(flag)
    })

    const TotalPoints = queue.length * 10;
    const attemps = attemps_number(result)
    const earnpoints = earnp_number(result, answer, 10)
    const flag = flagresult(TotalPoints, earnpoints)


    function onRestart() {
        dispatch(resetAllAction())
        dispatch(resetResultAction())
    }
    return (
        <div className='Container'>
            <h1 className='title text-light'>QUIZZES</h1>
            <div className='result flex-center'>
                <div className='flex'>
                    <span>Username </span>
                    <span className='bold'>{userId}<CheckUserExist></CheckUserExist></span>
                </div>
                <div className='flex'>
                    <span>Total Quiz Points : </span>
                    <span className='bold'>{TotalPoints || 0}</span>
                </div>
                <div className='flex'>
                    <span>Total Questions : </span>
                    <span className='bold'>{queue.length || 0}</span>
                </div>
                <div className='flex'>
                    <span>Total Attempts : </span>
                    <span className='bold'>{attemps || 0}</span>
                </div>
                <div className='flex'>
                    <span>Total Earn Points : </span>
                    <span className='bold'>{earnpoints || 0}</span>
                </div>
                <div className='flex'>
                    <span>Quiz result : </span>
                    <span className='bold' style={{ color: `${flag ? "green" : "red"}` }}>{flag ? 'Passed' : 'failed'}</span>
                </div>
            </div>
            <div className='start'>
                <Link className='btn' to={'/'} onClick={onRestart}>Restart</Link>
            </div>
            <div className='Container'>
                <div className='Container'>
                    <table>
                        <thead className='table-header'>
                            <tr className='table-row'>
                                <td>Name</td>
                                <td>Attempts</td>
                                <td>Earn Points</td>
                                <td>Result</td>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className='table-body'>
                                <td>{userId || "Unknown"}</td>
                                <td>{attemps || 0}</td>
                                <td>{earnpoints || 0}</td>
                                <td style={{ color: `${flag ? "green" : "red"}` }}>
                                    {flag ? "Passed" : "Failed"}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

        </div>

    )
}
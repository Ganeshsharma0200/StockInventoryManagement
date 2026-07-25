import React, { useEffect, useState } from 'react';
import { useFetchQuestion } from '../hooks/fetchQuestion'
import { useDispatch, useSelector } from 'react-redux';
// import { updateResultAction } from '../redux/result_reducer';
import { updateResult } from '../hooks/setResult';



export default function Question({ onChecked }) {

    const [checked, setChecked] = useState(undefined);
    const { trace } = useSelector(state => state.question);
    const result = useSelector(state => state.result.result);
    const [{ isLoading, apidata, serverError }] = useFetchQuestion();
     useSelector(state => console.log(state))
    const question = useSelector(state => state.question.queue?.[state.question.trace]);
    const dispatch = useDispatch()
    useEffect(() => {
        // console.log({trace,checked})
        dispatch(updateResult({ trace, checked }))
    }, [trace, checked, dispatch]);


    function onSelect(i) {
        onChecked(i)
        setChecked(i)
        dispatch(updateResult({ trace, checked }))
    }
    if (isLoading) return <h3 className='text-light'>is loading...</h3>
    if (serverError) return <h3 className='text-light'>{serverError || 'unknow error'}</h3>



    return (
        <div className='questions'>
            <h2 className='text-light'>{question?.question}</h2>
            <ul key={question?.id}>
                {
                    question?.options.map((q, i) => (
                        < li key={i}>
                            <input
                                type='radio'
                                value={false}
                                name='options'
                                id={`q${i}-option`}
                                onChange={() => onSelect(i)}
                            />
                            <label className='text-primary' htmlFor={`q${i}-option`}>{q}</label>
                            <div className={`check ${result[trace] == i ? 'checked' : ''}`}></div>
                        </li>
                    ))


                }
            </ul>
        </div >
    )
}
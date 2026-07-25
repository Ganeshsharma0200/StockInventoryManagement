import React from 'react';
import '../style/result.css'
export default function ResultTable() {
    
    return (
        <div>
            <table>
                <thead className='table-header'>
                    <tr className='table-row'>
                        <td>Name</td>
                        <td>Attempts</td>
                        <td>Earn points</td>
                        <td>Result</td>
                    </tr>

                </thead>
                <tbody>
                    <tr className='table-body'>
                        <td>Ganesh</td>
                        <td>10</td>
                        <td>60</td>
                        <td>Passed</td>
                    </tr>
                </tbody>
            </table>
        </div>
    )
}
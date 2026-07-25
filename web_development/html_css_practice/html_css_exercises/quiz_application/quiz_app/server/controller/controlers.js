import Question from "../models/questionSchema.js"
import result from "../models/resultScheama.js"
import questions, { answers } from '../database/data.js'



export async function getQuestion(req, res) {
    try {
        const q = await Question.find();
        res.json(q)
    } catch (error) {
        res.json({ error })
    }
}

export async function insertQuestion(req, res) {
    try {
        await Question.insertMany({ questions, answers })
        res.json({ msg: "Data Saved Successfully...!" })
    } catch (error) {
        res.json({ error })
    }

}


export async function delectQuestion(req, res) {
    try {
        await Question.deleteMany();
        res.json({ msg: "Questions Deleted Successfully...!" });
    } catch (error) {
        res.json({ error })
    }
}

export async function getResult(req, res) {
    try {
        const r = await result.find();
        res.json(r)
    } catch (error) {
        res.json({ error })
    }
}

export async function storeResult(req, res) {
    try {
        const { username, results, attempts, points, achived } = req.body;
        if(!username && !result) throw new Error('Data Not Provided...!');
        result.create({ username, results, attempts, points, achived })
        res.json({ msg : "Result Saved Successfully...!"})
        } 
   catch (error) {
        res.json({error})
   }
}
export async function dropResult(req, res) {
    try {
       await result.deleteMany();
        res.json({ msg: "Result Deleted Successfully...!" })
    } catch (error) {
        res.json({ error })
    }
}

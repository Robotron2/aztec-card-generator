import express from "express"
import {generateCard} from "../controllers/cardController.js"

const router = express.Router()

router.post( "/generate", generateCard )

export default router
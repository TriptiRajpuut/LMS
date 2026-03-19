import React, { useContext, useState } from 'react'
import './Signin.css'
import axios from 'axios'
import { AuthContext } from '../Context/AuthContext.js'
import Switch from '@material-ui/core/Switch';

function Signin() {

    const API_URL = "http://localhost:4000/"

    const { dispatch } = useContext(AuthContext)

    const [isStudent, setIsStudent] = useState(true)
    const [admissionId, setAdmissionId] = useState("")
    const [employeeId, setEmployeeId] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const loginCall = async (userCredential) => {
        dispatch({ type: "LOGIN_START" })
        setIsLoading(true)
        setError("")

        try {
            const res = await axios.post(API_URL + "api/auth/signin", userCredential)
            dispatch({ type: "LOGIN_SUCCESS", payload: res.data })
        }
        catch (err) {
            dispatch({ type: "LOGIN_FAILURE" })
            setError(err.response?.data || "Invalid Credentials")
        }

        setIsLoading(false)
    }

    const handleForm = (e) => {
        e.preventDefault()

        if (isStudent) {
            loginCall({
                admissionId: admissionId.trim(),
                password: password.trim()
            })
        } else {
            loginCall({
                employeeId: employeeId.trim(),
                password: password.trim()
            })
        }
    }

    return (
        <div className='signin-container'>
            <div className="signin-card">
                <form onSubmit={handleForm}>

                    <h2 className="signin-title">Log in</h2>
                    <p className="line"></p>

                    <div className="persontype-question">
                        <p>Are you a Staff member?</p>
                        <Switch
                            checked={!isStudent}
                            onChange={() => {
                                setIsStudent(!isStudent)
                                setAdmissionId("")
                                setEmployeeId("")
                                setError("")
                            }}
                            color="primary"
                        />
                    </div>

                    {error && <div className="error-message"><p>{error}</p></div>}

                    <div className="signin-fields">

                        <label>
                            <b>{isStudent ? "Admission ID" : "Employee ID"}</b>
                        </label>

                        <input
                            className='signin-textbox'
                            type="text"
                            placeholder={isStudent ? "Enter Admission ID" : "Enter Employee ID"}
                            required
                            value={isStudent ? admissionId : employeeId}
                            onChange={(e) =>
                                isStudent
                                    ? setAdmissionId(e.target.value)
                                    : setEmployeeId(e.target.value)
                            }
                        />

                        <label><b>Password</b></label>

                        <input
                            className='signin-textbox'
                            type="password"
                            minLength="6"
                            placeholder="Enter Password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                    </div>

                    <button
                        className="signin-button"
                        disabled={isLoading}
                    >
                        {isLoading ? "Logging in..." : "Log In"}
                    </button>

                </form>

                <div className='signup-option'>
                    <p className="signup-question">
                        Don't have an account? Contact Librarian
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Signin
import React, { useEffect, useState } from 'react'
import "../AdminDashboard.css"
import axios from "axios"
import { Dropdown } from 'semantic-ui-react'
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from 'moment';

function AddMember() {

    const API_URL = "http://localhost:4000/"  // ✅ FIXED

    const [isLoading, setIsLoading] = useState(false)

    const [userFullName, setUserFullName] = useState("")
    const [admissionId, setAdmissionId] = useState("")
    const [employeeId, setEmployeeId] = useState("")
    const [address, setAddress] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [mobileNumber, setMobileNumber] = useState("")
    const [recentAddedMembers, setRecentAddedMembers] = useState([])
    const [userType, setUserType] = useState("Student")
    const [gender, setGender] = useState("")
    const [age, setAge] = useState("")
    const [dob, setDob] = useState(null)
    const [dobString, setDobString] = useState("")

    const genderTypes = [
        { value: "Male", text: "Male" },
        { value: "Female", text: "Female" }
    ]

    const userTypes = [
        { value: 'Staff', text: 'Staff' },
        { value: 'Student', text: 'Student' }
    ]

    /* Add Member */
    const addMember = async (e) => {
        e.preventDefault()
        setIsLoading(true)

        if (!userFullName || !userType || !age || !dobString || !gender || !address || !mobileNumber || !email || !password) {
            alert("All the fields must be filled")
            setIsLoading(false)
            return
        }

        const userData = {
            userType,
            userFullName,
            admissionId: userType === "Student" ? admissionId : "",
            employeeId: userType === "Staff" ? employeeId : "",
            age,
            dob: dobString,
            gender,
            address,
            mobileNumber,
            email,
            password
        }

        try {
            const response = await axios.post(API_URL + "api/auth/register", userData)
            setRecentAddedMembers([response.data, ...recentAddedMembers.slice(0, 4)])

            // Reset form
            setUserFullName("")
            setAdmissionId("")
            setEmployeeId("")
            setAddress("")
            setMobileNumber("")
            setEmail("")
            setPassword("")
            setGender("")
            setAge("")
            setDob(null)
            setDobString("")
            setUserType("Student")

            alert("Member Added Successfully 🎉")
        }
        catch (err) {
            console.log(err)
            alert("Error Adding Member")
        }

        setIsLoading(false)
    }

    /* Fetch Members */
    useEffect(() => {
        const getMembers = async () => {
            try {
                const response = await axios.get(API_URL + "api/users/allmembers")
                setRecentAddedMembers(response.data.slice(0, 5))
            }
            catch (err) {
                console.log(err)
            }
        }
        getMembers()
    }, [])

    return (
        <div>
            <p className="dashboard-option-title">Add a Member</p>
            <div className="dashboard-title-line"></div>

            <form className="addmember-form" onSubmit={addMember}>

                <Dropdown
                    placeholder='User Type'
                    fluid
                    selection
                    value={userType}
                    options={userTypes}
                    onChange={(e, data) => setUserType(data.value)}
                />

                <input type="text" placeholder="Full Name" value={userFullName}
                    onChange={(e) => setUserFullName(e.target.value)} required />

                <input type="text"
                    placeholder={userType === "Student" ? "Admission ID" : "Employee ID"}
                    value={userType === "Student" ? admissionId : employeeId}
                    onChange={(e) =>
                        userType === "Student"
                            ? setAdmissionId(e.target.value)
                            : setEmployeeId(e.target.value)
                    }
                    required
                />

                <input type="text" placeholder="Mobile Number"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)} required />

                <Dropdown
                    placeholder='Gender'
                    fluid
                    selection
                    value={gender}
                    options={genderTypes}
                    onChange={(e, data) => setGender(data.value)}
                />

                <input type="text" placeholder="Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)} required />

                <DatePicker
                    className="date-picker"
                    placeholderText="MM/DD/YYYY"
                    selected={dob}
                    onChange={(date) => {
                        setDob(date)
                        setDobString(moment(date).format("MM/DD/YYYY"))
                    }}
                    dateFormat="MM/dd/yyyy"
                />

                <input type="text" placeholder="Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)} required />

                <input type="email" placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)} required />

                <input type="password" placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)} required />

                <input type="submit" value="SUBMIT" disabled={isLoading} />

            </form>

            <p className="dashboard-option-title">Recently Added Members</p>
            <div className="dashboard-title-line"></div>

            <table className='admindashboard-table'>
                <thead>
                    <tr>
                        <th>S.No</th>
                        <th>Member Type</th>
                        <th>Member ID</th>
                        <th>Member Name</th>
                    </tr>
                </thead>
                <tbody>
                    {recentAddedMembers.map((member, index) => (
                        <tr key={index}>
                            <td>{index + 1}</td>
                            <td>{member.userType}</td>
                            <td>{member.userType === "Student" ? member.admissionId : member.employeeId}</td>
                            <td>{member.userFullName}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default AddMember
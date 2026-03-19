import React, { useContext, useEffect, useState } from 'react'
import "../AdminDashboard.css"
import axios from "axios"
import { AuthContext } from '../../../../Context/AuthContext'
import { Dropdown } from 'semantic-ui-react'
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment"

function AddTransaction() {

    const API_URL = "http://localhost:4000/"   // ✅ FIXED

    const [isLoading, setIsLoading] = useState(false)
    const { user } = useContext(AuthContext)

    const [borrowerId, setBorrowerId] = useState("")
    const [borrowerDetails, setBorrowerDetails] = useState({})
    const [bookId, setBookId] = useState("")
    const [recentTransactions, setRecentTransactions] = useState([])
    const [allMembers, setAllMembers] = useState([])
    const [allBooks, setAllBooks] = useState([])

    const [fromDate, setFromDate] = useState(null)
    const [fromDateString, setFromDateString] = useState("")

    const [toDate, setToDate] = useState(null)
    const [toDateString, setToDateString] = useState("")

    const transactionTypes = [
        { value: 'Reserved', text: 'Reserve' },
        { value: 'Issued', text: 'Issue' }
    ]

    const [transactionType, setTransactionType] = useState("")

    /* Add Transaction */
    const addTransaction = async (e) => {
        e.preventDefault()
        setIsLoading(true)

        if (!bookId || !borrowerId || !transactionType || !fromDate || !toDate) {
            alert("Fields must not be empty")
            setIsLoading(false)
            return
        }

        try {
            const borrowerRes = await axios.get(API_URL + "api/users/getuser/" + borrowerId)
            const bookRes = await axios.get(API_URL + "api/books/getbook/" + bookId)

            const bookAvailable = bookRes.data.bookCountAvailable

            if (
                (bookAvailable > 0 && (transactionType === "Issued" || transactionType === "Reserved")) ||
                (bookAvailable === 0 && transactionType === "Reserved")
            ) {

                const transactionData = {
                    bookId,
                    borrowerId,
                    borrowerName: borrowerRes.data.userFullName,
                    bookName: bookRes.data.bookName,
                    transactionType,
                    fromDate: fromDateString,
                    toDate: toDateString,
                    isAdmin: user.isAdmin
                }

                const response = await axios.post(API_URL + "api/transactions/add-transaction", transactionData)

                await axios.put(API_URL + `api/users/${response.data._id}/move-to-activetransactions`, {
                    userId: borrowerId,
                    isAdmin: user.isAdmin
                })

                await axios.put(API_URL + "api/books/updatebook/" + bookId, {
                    isAdmin: user.isAdmin,
                    bookCountAvailable: bookAvailable - 1
                })

                setRecentTransactions([response.data, ...recentTransactions.slice(0, 4)])

                setBorrowerId("")
                setBookId("")
                setTransactionType("")
                setFromDate(null)
                setToDate(null)
                setFromDateString("")
                setToDateString("")

                alert("Transaction was Successful 🎉")
            } else {
                alert("The book is not available")
            }

        } catch (err) {
            console.log(err)
            alert("Error adding transaction")
        }

        setIsLoading(false)
    }

    /* Fetch Transactions */
    useEffect(() => {
        const getTransactions = async () => {
            try {
                const response = await axios.get(API_URL + "api/transactions/all-transactions")
                setRecentTransactions(response.data.slice(0, 5))
            } catch (err) {
                console.log(err)
            }
        }
        getTransactions()
    }, [])

    /* Fetch Borrower Details */
    useEffect(() => {
        const getBorrowerDetails = async () => {
            if (!borrowerId) return
            try {
                const response = await axios.get(API_URL + "api/users/getuser/" + borrowerId)
                setBorrowerDetails(response.data)
            } catch (err) {
                console.log(err)
            }
        }
        getBorrowerDetails()
    }, [borrowerId])

    /* Fetch Members */
    useEffect(() => {
        const getMembers = async () => {
            try {
                const response = await axios.get(API_URL + "api/users/allmembers")
                const members = response.data.map(member => ({
                    value: member._id,
                    text: member.userType === "Student"
                        ? `${member.userFullName} [${member.admissionId}]`
                        : `${member.userFullName} [${member.employeeId}]`
                }))
                setAllMembers(members)
            } catch (err) {
                console.log(err)
            }
        }
        getMembers()
    }, [])

    /* Fetch Books */
    useEffect(() => {
        const getBooks = async () => {
            try {
                const response = await axios.get(API_URL + "api/books/allbooks")
                const books = response.data.map(book => ({
                    value: book._id,
                    text: book.bookName
                }))
                setAllBooks(books)
            } catch (err) {
                console.log(err)
            }
        }
        getBooks()
    }, [])

    return (
        <div>
            <p className="dashboard-option-title">Add a Transaction</p>
            <div className="dashboard-title-line"></div>

            <form className='transaction-form' onSubmit={addTransaction}>

                <Dropdown
                    placeholder='Select Member'
                    fluid
                    search
                    selection
                    value={borrowerId}
                    options={allMembers}
                    onChange={(e, data) => setBorrowerId(data.value)}
                />

                <Dropdown
                    placeholder='Select Book'
                    fluid
                    search
                    selection
                    value={bookId}
                    options={allBooks}
                    onChange={(e, data) => setBookId(data.value)}
                />

                <Dropdown
                    placeholder='Select Transaction'
                    fluid
                    selection
                    value={transactionType}
                    options={transactionTypes}
                    onChange={(e, data) => setTransactionType(data.value)}
                />

                <DatePicker
                    selected={fromDate}
                    onChange={(date) => {
                        setFromDate(date)
                        setFromDateString(moment(date).format("MM/DD/YYYY"))
                    }}
                    minDate={new Date()}
                    dateFormat="MM/dd/yyyy"
                />

                <DatePicker
                    selected={toDate}
                    onChange={(date) => {
                        setToDate(date)
                        setToDateString(moment(date).format("MM/DD/YYYY"))
                    }}
                    minDate={new Date()}
                    dateFormat="MM/dd/yyyy"
                />

                <input type="submit" value="SUBMIT" disabled={isLoading} />

            </form>
        </div>
    )
}

export default AddTransaction
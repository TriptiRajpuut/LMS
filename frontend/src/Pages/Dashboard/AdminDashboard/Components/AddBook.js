import React, { useContext, useEffect, useState } from 'react'
import "../AdminDashboard.css"
import axios from "axios"
import { AuthContext } from '../../../../Context/AuthContext'
import { Dropdown } from 'semantic-ui-react'

function AddBook() {

    const API_URL = "http://localhost:4000/"   // ✅ FIXED

    const [isLoading, setIsLoading] = useState(false)
    const { user } = useContext(AuthContext)

    const [bookName, setBookName] = useState("")
    const [alternateTitle, setAlternateTitle] = useState("")
    const [author, setAuthor] = useState("")
    const [bookCountAvailable, setBookCountAvailable] = useState("")
    const [language, setLanguage] = useState("")
    const [publisher, setPublisher] = useState("")
    const [allCategories, setAllCategories] = useState([])
    const [selectedCategories, setSelectedCategories] = useState([])
    const [recentAddedBooks, setRecentAddedBooks] = useState([])

    /* Fetch all Categories */
    useEffect(() => {
        const getAllCategories = async () => {
            try {
                const response = await axios.get(API_URL + "api/categories/allcategories")
                const all_categories = response.data.map(category => ({
                    value: category._id,
                    text: category.categoryName
                }))
                setAllCategories(all_categories)
            }
            catch (err) {
                console.log(err)
            }
        }
        getAllCategories()
    }, [])

    /* Add Book */
    const addBook = async (e) => {
        e.preventDefault()
        setIsLoading(true)

        const BookData = {
            bookName,
            alternateTitle,
            author,
            bookCountAvailable,
            language,
            publisher,
            categories: selectedCategories,
            isAdmin: user.isAdmin
        }

        try {
            const response = await axios.post(API_URL + "api/books/addbook", BookData)

            setRecentAddedBooks([response.data, ...recentAddedBooks.slice(0, 4)])

            setBookName("")
            setAlternateTitle("")
            setAuthor("")
            setBookCountAvailable("")
            setLanguage("")
            setPublisher("")
            setSelectedCategories([])

            alert("Book Added Successfully 🎉")
        }
        catch (err) {
            console.log(err)
            alert("Error Adding Book")
        }

        setIsLoading(false)
    }

    /* Fetch Recently Added Books */
    useEffect(() => {
        const getallBooks = async () => {
            try {
                const response = await axios.get(API_URL + "api/books/allbooks")
                setRecentAddedBooks(response.data.slice(0, 5))
            }
            catch (err) {
                console.log(err)
            }
        }
        getallBooks()
    }, [])

    return (
        <div>
            <p className="dashboard-option-title">Add a Book</p>
            <div className="dashboard-title-line"></div>

            <form className='addbook-form' onSubmit={addBook}>

                <label>Book Name *</label>
                <input type="text" value={bookName} onChange={(e) => setBookName(e.target.value)} required />

                <label>Alternate Title</label>
                <input type="text" value={alternateTitle} onChange={(e) => setAlternateTitle(e.target.value)} />

                <label>Author *</label>
                <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} required />

                <label>Language</label>
                <input type="text" value={language} onChange={(e) => setLanguage(e.target.value)} />

                <label>Publisher</label>
                <input type="text" value={publisher} onChange={(e) => setPublisher(e.target.value)} />

                <label>No. of Copies *</label>
                <input type="number" value={bookCountAvailable} onChange={(e) => setBookCountAvailable(e.target.value)} required />

                <label>Categories *</label>
                <Dropdown
                    placeholder='Category'
                    fluid
                    multiple
                    search
                    selection
                    options={allCategories}
                    value={selectedCategories}
                    onChange={(e, data) => setSelectedCategories(data.value)}
                />

                <input type="submit" value="SUBMIT" disabled={isLoading} />

            </form>

            <div>
                <p className="dashboard-option-title">Recently Added Books</p>
                <div className="dashboard-title-line"></div>

                <table className='admindashboard-table'>
                    <thead>
                        <tr>
                            <th>S.No</th>
                            <th>Book Name</th>
                            <th>Added Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recentAddedBooks.map((book, index) => (
                            <tr key={index}>
                                <td>{index + 1}</td>
                                <td>{book.bookName}</td>
                                <td>{book.createdAt?.substring(0, 10)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default AddBook
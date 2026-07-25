import sqlite3
from tkinter import *
from tkinter import messagebox

# Create a connection to the database
conn = sqlite3.connect('library.db')

# Create a cursor
c = conn.cursor()

# Create Books table
c.execute("""CREATE TABLE IF NOT EXISTS books (
            title TEXT,
            author TEXT,
            isbn TEXT,
            available INTEGER
            )""")

# Commit the transaction
conn.commit()

# Close the connection
conn.close()

# Define function to submit a book into the database
def submit():
    conn = sqlite3.connect('library.db')
    c = conn.cursor()
    c.execute("INSERT INTO books VALUES (:title, :author, :isbn, :available)",
              {
                  'title': title.get(),
                  'author': author.get(),
                  'isbn': isbn.get(),
                  'available': 1
              })
    conn.commit()
    conn.close()
    clear_entries()
    messagebox.showinfo("Success", "Book added successfully")

# Define function to query the database
def query():
    conn = sqlite3.connect('library.db')
    c = conn.cursor()
    c.execute("SELECT *, rowid FROM books")
    records = c.fetchall()
    print_records = ''
    for record in records:
        print_records += f"{record[0]} by {record[1]} (ISBN: {record[2]}) - ID: {record[4]}\n"
    query_label.config(text=print_records)
    conn.commit()
    conn.close()

# Define function to clear the entry fields
def clear_entries():
    title.delete(0, END)
    author.delete(0, END)
    isbn.delete(0, END)

# Define function to delete a book from the database
def delete_book():
    conn = sqlite3.connect('library.db')
    c = conn.cursor()
    c.execute("DELETE FROM books WHERE rowid=?", (delete_id.get(),))
    conn.commit()
    conn.close()
    messagebox.showinfo("Success", "Book deleted successfully")

root = Tk()
root.title("Library Management System")

# Create text boxes
title = Entry(root, width=30)
title.grid(row=0, column=1, padx=20)
author = Entry(root, width=30)
author.grid(row=1, column=1)
isbn = Entry(root, width=30)
isbn.grid(row=2, column=1)
delete_id = Entry(root, width=30)
delete_id.grid(row=9, column=1)

# Create text box labels
title_label = Label(root, text="Title")
title_label.grid(row=0, column=0)
author_label = Label(root, text="Author")
author_label.grid(row=1, column=0)
isbn_label = Label(root, text="ISBN")
isbn_label.grid(row=2, column=0)
delete_id_label = Label(root, text="ID")
delete_id_label.grid(row=9, column=0)

# Create Submit Button
submit_btn = Button(root, text="Add Book", command=submit)
submit_btn.grid(row=6, column=0, columnspan=2, pady=10, padx=10, ipadx=100)

# Create a Query Button
query_btn = Button(root, text="Show Records", command=query)
query_btn.grid(row=7, column=0, columnspan=2, pady=10, padx=10, ipadx=137)

# Create a Delete Button
delete_btn = Button(root, text="Delete Book", command=delete_book)
delete_btn.grid(row=10, column=0, columnspan=2, pady=10, padx=10, ipadx=136)

# Create a Query Label
query_label = Label(root, text="")
query_label.grid(row=11, column=0, columnspan=2)

root.mainloop()
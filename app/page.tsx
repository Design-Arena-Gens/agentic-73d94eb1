'use client'

import { useState, useEffect } from 'react'

type Priority = 'low' | 'medium' | 'high'

interface Card {
  id: string
  title: string
  description: string
  priority: Priority
}

interface Column {
  id: string
  title: string
  cards: Card[]
}

const initialColumns: Column[] = [
  {
    id: 'todo',
    title: 'To Do',
    cards: [
      {
        id: '1',
        title: 'Design new landing page',
        description: 'Create mockups and wireframes for the new homepage',
        priority: 'high'
      },
      {
        id: '2',
        title: 'Update documentation',
        description: 'Add examples and tutorials to the docs',
        priority: 'medium'
      }
    ]
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    cards: [
      {
        id: '3',
        title: 'Implement authentication',
        description: 'Add OAuth and JWT authentication to the API',
        priority: 'high'
      }
    ]
  },
  {
    id: 'done',
    title: 'Done',
    cards: [
      {
        id: '4',
        title: 'Setup project repository',
        description: 'Initialize Git repo and configure CI/CD',
        priority: 'low'
      }
    ]
  }
]

export default function Home() {
  const [columns, setColumns] = useState<Column[]>(initialColumns)
  const [draggedCard, setDraggedCard] = useState<{ card: Card; sourceColumnId: string } | null>(null)
  const [addingCardToColumn, setAddingCardToColumn] = useState<string | null>(null)
  const [newCard, setNewCard] = useState({ title: '', description: '', priority: 'medium' as Priority })

  useEffect(() => {
    const saved = localStorage.getItem('kanban-columns')
    if (saved) {
      setColumns(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('kanban-columns', JSON.stringify(columns))
  }, [columns])

  const handleDragStart = (card: Card, columnId: string) => {
    setDraggedCard({ card, sourceColumnId: columnId })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (targetColumnId: string) => {
    if (!draggedCard) return

    const { card, sourceColumnId } = draggedCard

    if (sourceColumnId === targetColumnId) {
      setDraggedCard(null)
      return
    }

    setColumns(prevColumns => {
      const newColumns = prevColumns.map(col => {
        if (col.id === sourceColumnId) {
          return {
            ...col,
            cards: col.cards.filter(c => c.id !== card.id)
          }
        }
        if (col.id === targetColumnId) {
          return {
            ...col,
            cards: [...col.cards, card]
          }
        }
        return col
      })
      return newColumns
    })

    setDraggedCard(null)
  }

  const handleAddCard = (columnId: string) => {
    if (!newCard.title.trim()) return

    const card: Card = {
      id: Date.now().toString(),
      title: newCard.title,
      description: newCard.description,
      priority: newCard.priority
    }

    setColumns(prevColumns =>
      prevColumns.map(col =>
        col.id === columnId
          ? { ...col, cards: [...col.cards, card] }
          : col
      )
    )

    setNewCard({ title: '', description: '', priority: 'medium' })
    setAddingCardToColumn(null)
  }

  const handleDeleteCard = (columnId: string, cardId: string) => {
    setColumns(prevColumns =>
      prevColumns.map(col =>
        col.id === columnId
          ? { ...col, cards: col.cards.filter(c => c.id !== cardId) }
          : col
      )
    )
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Kanban Board</h1>
        <p>Organize your tasks and boost productivity</p>
      </header>

      <div className="board">
        {columns.map(column => (
          <div
            key={column.id}
            className="column"
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(column.id)}
          >
            <div className="column-header">
              <h2 className="column-title">{column.title}</h2>
              <span className="column-count">{column.cards.length}</span>
            </div>

            <div className="cards">
              {column.cards.map(card => (
                <div
                  key={card.id}
                  className="card"
                  draggable
                  onDragStart={() => handleDragStart(card, column.id)}
                >
                  <h3 className="card-title">{card.title}</h3>
                  <p className="card-description">{card.description}</p>
                  <div className="card-footer">
                    <span className={`card-priority priority-${card.priority}`}>
                      {card.priority}
                    </span>
                    <button
                      className="card-delete"
                      onClick={() => handleDeleteCard(column.id, card.id)}
                      title="Delete card"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {addingCardToColumn === column.id ? (
              <div className="card-form">
                <input
                  type="text"
                  placeholder="Card title"
                  value={newCard.title}
                  onChange={(e) => setNewCard({ ...newCard, title: e.target.value })}
                  autoFocus
                />
                <textarea
                  placeholder="Description"
                  value={newCard.description}
                  onChange={(e) => setNewCard({ ...newCard, description: e.target.value })}
                />
                <select
                  value={newCard.priority}
                  onChange={(e) => setNewCard({ ...newCard, priority: e.target.value as Priority })}
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
                <div className="card-form-buttons">
                  <button
                    className="card-form-add"
                    onClick={() => handleAddCard(column.id)}
                  >
                    Add Card
                  </button>
                  <button
                    className="card-form-cancel"
                    onClick={() => {
                      setAddingCardToColumn(null)
                      setNewCard({ title: '', description: '', priority: 'medium' })
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                className="add-card-btn"
                onClick={() => setAddingCardToColumn(column.id)}
              >
                + Add Card
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

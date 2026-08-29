import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'
import './App.css'

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
)

function App() {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [newCategory, setNewCategory] = useState('')

  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('tasks')
    return savedTasks ? JSON.parse(savedTasks) : []
  })

  const [categories, setCategories] = useState(() => {
    const savedCategories = localStorage.getItem('categories')

    return savedCategories
      ? JSON.parse(savedCategories)
      : ['Frontend', 'Design', 'Testing']
  })

  const people = [
    { id: 1, name: 'Student 1' },
    { id: 2, name: 'Student 2' },
    { id: 3, name: 'Student 3' },
  ]

  const emptyForm = {
    title: '',
    description: '',
    category: categories[0] || '',
    startDate: '',
    dueDate: '',
    responsible: 'Student 1',
    status: 'TO DO',
    completeDate: '',
  }

  const [formData, setFormData] = useState(emptyForm)

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories))
  }, [categories])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData({
      ...formData,
      [name]: value,
    })
  }

  function openAddForm() {
    setEditingId(null)

    setFormData({
      title: '',
      description: '',
      category: categories[0] || '',
      startDate: '',
      dueDate: '',
      responsible: 'Student 1',
      status: 'TO DO',
      completeDate: '',
    })

    setShowForm(true)
  }

  function closeForm() {
    setEditingId(null)
    setShowForm(false)
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!formData.title.trim()) {
      alert('Please enter a task title.')
      return
    }

    if (!formData.startDate || !formData.dueDate) {
      alert('Please select start date and due date.')
      return
    }

    if (formData.startDate > formData.dueDate) {
      alert('Due date cannot be before start date.')
      return
    }

    if (editingId !== null) {
      setTasks(
        tasks.map((task) => {
          if (task.id === editingId) {
            return {
              ...task,
              ...formData,

              completeDate:
                formData.status === 'DONE'
                  ? task.completeDate ||
                    new Date().toISOString().split('T')[0]
                  : '',
            }
          }

          return task
        }),
      )
    } else {
      const newTask = {
        id: Date.now(),
        ...formData,

        completeDate:
          formData.status === 'DONE'
            ? new Date().toISOString().split('T')[0]
            : '',
      }

      setTasks([...tasks, newTask])
    }

    closeForm()
  }

  function moveTask(id, newStatus) {
    setTasks(
      tasks.map((task) => {
        if (task.id === id) {
          return {
            ...task,
            status: newStatus,

            completeDate:
              newStatus === 'DONE'
                ? new Date().toISOString().split('T')[0]
                : '',
          }
        }

        return task
      }),
    )
  }

  function editTask(task) {
    setEditingId(task.id)

    setFormData({
      title: task.title,
      description: task.description,
      category: task.category,
      startDate: task.startDate,
      dueDate: task.dueDate,
      responsible: task.responsible,
      status: task.status,
      completeDate: task.completeDate || '',
    })

    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  function deleteTask(id) {
    const answer = window.confirm(
      'Are you sure you want to delete this task?',
    )

    if (answer) {
      setTasks(tasks.filter((task) => task.id !== id))
    }
  }

  function addCategory() {
    const categoryName = newCategory.trim()

    if (!categoryName) {
      alert('Please enter a category name.')
      return
    }

    const exists = categories.some(
      (category) =>
        category.toLowerCase() === categoryName.toLowerCase(),
    )

    if (exists) {
      alert('This category already exists.')
      return
    }

    setCategories([...categories, categoryName])

    setFormData({
      ...formData,
      category: categoryName,
    })

    setNewCategory('')
  }

  function renderTask(task) {
    return (
      <div className="task-card" key={task.id}>
        <h3>{task.title}</h3>

        <p>{task.description}</p>

        <p>
          <strong>Category:</strong> {task.category}
        </p>

        <p>
          <strong>Responsible:</strong> {task.responsible}
        </p>

        <p>
          <strong>Start:</strong> {task.startDate}
        </p>

        <p>
          <strong>Due:</strong> {task.dueDate}
        </p>

        {task.status === 'DONE' && (
          <p>
            <strong>Completed:</strong> {task.completeDate}
          </p>
        )}

        <div className="task-actions">
          {task.status === 'TO DO' && (
            <button onClick={() => moveTask(task.id, 'DOING')}>
              Move to DOING
            </button>
          )}

          {task.status === 'DOING' && (
            <>
              <button onClick={() => moveTask(task.id, 'TO DO')}>
                Move Back
              </button>

              <button onClick={() => moveTask(task.id, 'DONE')}>
                Move to DONE
              </button>
            </>
          )}

          {task.status === 'DONE' && (
            <button onClick={() => moveTask(task.id, 'DOING')}>
              Move Back
            </button>
          )}

          <button onClick={() => editTask(task)}>
            Edit
          </button>

          <button onClick={() => deleteTask(task.id)}>
            Delete
          </button>
        </div>
      </div>
    )
  }

  function KanbanPage() {
    return (
      <div className="app">
        <div className="top-bar">
          <h1>Kanban Board</h1>

          <button
            className="add-task-btn"
            onClick={openAddForm}
          >
            + Add Task
          </button>
        </div>

        {showForm && (
          <form
            className="task-form"
            onSubmit={handleSubmit}
          >
            <h2>
              {editingId !== null
                ? 'Edit Task'
                : 'Add New Task'}
            </h2>

            <label>Title</label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Task title"
            />

            <label>Description</label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Task description"
            />

            <label>Category</label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ))}
            </select>

            <div className="category-section">
              <input
                type="text"
                value={newCategory}
                onChange={(event) =>
                  setNewCategory(event.target.value)
                }
                placeholder="New category"
              />

              <button
                type="button"
                onClick={addCategory}
              >
                Add Category
              </button>
            </div>

            <label>Responsible Person</label>

            <select
              name="responsible"
              value={formData.responsible}
              onChange={handleChange}
            >
              {people.map((person) => (
                <option
                  key={person.id}
                  value={person.name}
                >
                  {person.name}
                </option>
              ))}
            </select>

            <label>Start Date</label>

            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
            />

            <label>Due Date</label>

            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
            />

            <label>Status</label>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="TO DO">TO DO</option>
              <option value="DOING">DOING</option>
              <option value="DONE">DONE</option>
            </select>

            <div className="form-buttons">
              <button type="submit">
                {editingId !== null
                  ? 'Update Task'
                  : 'Save Task'}
              </button>

              <button
                type="button"
                onClick={closeForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="board">
          <div className="column">
            <h2>TO DO</h2>

            {tasks
              .filter((task) => task.status === 'TO DO')
              .map(renderTask)}
          </div>

          <div className="column">
            <h2>DOING</h2>

            {tasks
              .filter((task) => task.status === 'DOING')
              .map(renderTask)}
          </div>

          <div className="column">
            <h2>DONE</h2>

            {tasks
              .filter((task) => task.status === 'DONE')
              .map(renderTask)}
          </div>
        </div>
      </div>
    )
  }

  function DashboardPage() {
    const today = new Date().toISOString().split('T')[0]

    const totalTasks = tasks.length

    const todoCount = tasks.filter(
      (task) => task.status === 'TO DO',
    ).length

    const doingCount = tasks.filter(
      (task) => task.status === 'DOING',
    ).length

    const doneCount = tasks.filter(
      (task) => task.status === 'DONE',
    ).length

    const overdueCount = tasks.filter(
      (task) =>
        task.status !== 'DONE' &&
        task.dueDate &&
        task.dueDate < today,
    ).length

    const categoryCounts = categories.map(
      (category) =>
        tasks.filter(
          (task) => task.category === category,
        ).length,
    )

    const completedTasks = tasks.filter(
      (task) =>
        task.status === 'DONE' &&
        task.completeDate &&
        task.dueDate,
    )

    const earlyCount = completedTasks.filter(
      (task) => task.completeDate < task.dueDate,
    ).length

    const onTimeCount = completedTasks.filter(
      (task) => task.completeDate === task.dueDate,
    ).length

    const lateCount = completedTasks.filter(
      (task) => task.completeDate > task.dueDate,
    ).length

    const statusChartData = {
      labels: ['TO DO', 'DOING', 'DONE'],
      datasets: [
        {
          label: 'Tasks',
          data: [todoCount, doingCount, doneCount],
          backgroundColor: [
            '#f39c12',
            '#3498db',
            '#2ecc71',
          ],
        },
      ],
    }

    const categoryChartData = {
      labels: categories,
      datasets: [
        {
          label: 'Number of Tasks',
          data: categoryCounts,
          backgroundColor: '#3498db',
        },
      ],
    }

    const completionChartData = {
      labels: ['Early', 'On Time', 'Late'],
      datasets: [
        {
          label: 'Completed Tasks',
          data: [
            earlyCount,
            onTimeCount,
            lateCount,
          ],
          backgroundColor: [
            '#2ecc71',
            '#3498db',
            '#e74c3c',
          ],
        },
      ],
    }

    return (
      <div className="dashboard">
        <h1>Dashboard</h1>

        <div className="summary-cards">
          <div className="summary-card">
            <h3>Total Tasks</h3>
            <p>{totalTasks}</p>
          </div>

          <div className="summary-card">
            <h3>TO DO</h3>
            <p>{todoCount}</p>
          </div>

          <div className="summary-card">
            <h3>DOING</h3>
            <p>{doingCount}</p>
          </div>

          <div className="summary-card">
            <h3>DONE</h3>
            <p>{doneCount}</p>
          </div>

          <div className="summary-card">
            <h3>Overdue</h3>
            <p>{overdueCount}</p>
          </div>
        </div>

        <div className="charts">
          <div className="chart-box">
            <h2>Task Status</h2>

            <div className="doughnut-container">
              <Doughnut data={statusChartData} />
            </div>
          </div>

          <div className="chart-box">
            <h2>Tasks by Category</h2>

            <Bar data={categoryChartData} />
          </div>

          <div className="chart-box">
            <h2>Completion Performance</h2>

            <Bar data={completionChartData} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <nav className="navbar">
        <h2>Task Manager</h2>

        <div className="nav-links">
          <Link to="/">Kanban Board</Link>
          <Link to="/dashboard">Dashboard</Link>
        </div>
      </nav>

      <Routes>
  <Route
    path="/"
    element={KanbanPage()}
  />

  <Route
    path="/dashboard"
    element={DashboardPage()}
  />
</Routes>
    </>
  )
}

export default App
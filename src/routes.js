import { randomUUID } from 'node:crypto'
import { Database } from './database.js'
import { multipart } from './middlewares/multipart.js'
import { buildRoutePath } from './utils/build-route-path.js'
import { parseCSV } from './utils/parse-csv.js'

const database = new Database()



export const routes = [
  {
    method: 'GET',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
        const { search } = req.query
        const tasks = database.select('tasks', search ? {
            title: search,
            description: search,
        } : null)

        return res.end(JSON.stringify(tasks))
    }
  },
  {
    method: 'POST',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
      const { title, description } = req.body

      const task = {
        id: randomUUID(),
        title,
        description,
        created_at: new Date(),
        updated_at: new Date(),
        completed_at: null,
      }

      database.insert('tasks', task)

      return res.writeHead(201).end()
    }
  },
  {
    method: 'PUT',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
        const { id } = req.params
        const { title, description } = req.body
        const [existingTask] = database.select('tasks', { id })
        if (!existingTask) {
            return res.writeHead(404).end()
        }

        database.update('tasks', id, {
            title,
            description,
            created_at: existingTask.created_at,
            updated_at: new Date(),
            completed_at: existingTask.completed_at,
        })

        return res.writeHead(204).end()
    }
  },
 {
  method: 'POST',
  path: buildRoutePath('/tasks/batch'),
  handler: async (req, res) => {
    try {
      console.log('=== CSV UPLOAD DEBUG ===')
      console.log('Request headers:', req.headers)

      await multipart(req, res)

      if (!req.file) {
        throw new Error('Nenhum arquivo enviado (campo "file")')
      }

      const csvData = req.file.buffer.toString('utf8')
      console.log('CSV bytes:', req.file.buffer.length)
      console.log('CSV preview:', csvData.slice(0, 120))

      const tasks = await parseCSV(csvData)
      console.log('Parsed tasks:', tasks.length)

      for (const task of tasks) {
        database.insert('tasks', task)
      }

      return res.writeHead(201).end(JSON.stringify({
        message: 'CSV processed successfully',
        tasksCreated: tasks.length
      }))
    } catch (error) {
      console.error('Error processing CSV:', error)
      return res.writeHead(400).end(JSON.stringify({
        error: error.message
      }))
    }
  }
},
  {
    method: 'DELETE',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
        const { id } = req.params
        const [existingTask] = database.select('tasks', { id })
        if (!existingTask) {
            return res.writeHead(404).end()
        }

        database.delete('tasks', id)

        return res.writeHead(204).end()
    }
  },
  {
    method: 'PATCH',
    path: buildRoutePath('/tasks/:id/complete'),
    handler: (req, res) => {
        const { id } = req.params
        const [existingTask] = database.select('tasks', { id })
        if (!existingTask) {
            return res.writeHead(404).end()
        }

        database.update('tasks', id, {
            title: existingTask.title,
            description: existingTask.description,
            created_at: existingTask.created_at,
            updated_at: new Date(),
            completed_at: existingTask.completed_at ? null : new Date()
        })
        return res.writeHead(204).end()
    }
  }
]

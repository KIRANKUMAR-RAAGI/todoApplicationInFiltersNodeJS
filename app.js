const express = require('express')
const path = require('path')
const dbPath = path.join(__dirname, 'todoApplication.db')

const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const app = express()
app.use(express.json())

let db = null

const initializeDbServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server is Running at http://localhost:3000/')
    })
  } catch (e) {
    console.log(`Db Server Error ${e.message}`)
    process.exit(1)
  }
}
initializeDbServer()

//API 1
const hasPriorityAndStatusProperty = requestQuery => {
  return (
    requestQuery.priority !== undefined && requestQuery.status !== undefined
  )
}

const hasPriorityProperty = requestQuery => {
  return requestQuery.priority !== undefined
}

const hasStatusProperty = requestQuery => {
  return requestQuery.status !== undefined
}

app.get('/todos/', async (request, response) => {
  let data = null
  let getTodoquery = ''
  const {status, priority, search_q = ''} = request.query

  switch (true) {
    case hasPriorityAndStatusProperty(request.query):
      getTodoquery = `
        SELECT * FROM 
          todo 
        WHERE 
          status = '${status}'
          AND priority = '${priority}'
          AND todo LIKE "%${search_q}%";
          `
      break
    case hasPriorityProperty(request.query):
      getTodoquery = `
        SELECT * FROM 
          todo 
        WHERE 
          priority = '${priority}'
          AND todo LIKE "%${search_q}%";
          `
      break
    case hasStatusProperty(request.query):
      getTodoquery = `
        SELECT * FROM 
          todo 
        WHERE 
          status = '${status}'
          AND todo LIKE "%${search_q}%";
          `
      break
    default:
      getTodoquery = `
        SELECT * FROM 
          todo 
        WHERE 
         todo LIKE "%${search_q}%";
          `
      break
  }
  data = await db.all(getTodoquery)
  response.send(data)
})

//API 2

app.get('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params

  const getTodoQuery = `
  SELECT * FROM todo WHERE id = ${todoId};
  `
  const todoResponse = await db.get(getTodoQuery)
  response.send(todoResponse)
})

//API 3

app.post('/todos/', async (request, response) => {
  const {id, todo, priority, status} = request.body

  const insertTodoQuery = `
  INSERT INTO todo(id,todo,priority,status)
  VALUES (${id},'${todo}','${priority}','${status}')
  `
  const insertResponse = await db.run(insertTodoQuery)
  response.send('Todo Successfully Added')
})

//API 4

app.put('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const {todo, status, priority} = request.body

  switch (true) {
    case status !== undefined:
      const updateStatusQuery = `
        UPDATE todo
        SET status = "${status}"
        WHERE id = ${todoId}
  `
      await db.run(updateStatusQuery)
      response.send('Status Updated')
      break
    case todo !== undefined:
      const updateTodoQuery = `
        UPDATE todo
        SET todo = "${todo}"
        WHERE id = ${todoId}
  `
      await db.run(updateTodoQuery)
      response.send('Todo Updated')
      break
    case priority !== undefined:
      const updatePriorityQuery = `
        UPDATE todo
        SET priority = "${priority}"
        WHERE id = ${todoId}
  `
      await db.run(updatePriorityQuery)
      response.send('Priority Updated')
      break
  }
})

//API 5

app.delete('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const removeTodoQuery = `
  DELETE FROM todo WHERE id = ${todoId};
  `
  await db.run(removeTodoQuery)
  response.send('Todo Deleted')
})

//
app.get('/todos/', async (request, response) => {
  const getQuery = `
  SELECT * FROM todo;
  `
  const dbResponse = await db.all(getQuery)
  response.send(dbResponse)
})
module.exports = app

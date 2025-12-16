const https = require('https')
const fs = require('fs')
const PORT = 8000

const options = {
    key: fs.readFileSync("localhost.key"),
    cert: fs.readFileSync("localhost.crt")
}
const server= https.createServer(options, (req, res)=>{
    res.writeHead(200,{
        'Content-Type': 'text/html',    
        'X-Powered-By': 'Node.js'
    })

    res.end('<h1> Welcome to 127.0.0.1 AKA LocalHost. </h1>')
})

server.listen(PORT, 'localhost', ()=>{console.log(`Server is running on localhsot on port: ${PORT}`)})


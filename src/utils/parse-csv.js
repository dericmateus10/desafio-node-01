import { parse } from 'csv-parse'
import { randomUUID } from 'node:crypto'

export async function parseCSV(csvData) {
  const firstLine = csvData.split(/\r?\n/, 1)[0] || ''
  const delimiter = firstLine.includes(';') ? ';' : ','

  return new Promise((resolve, reject) => {
    parse(csvData, {
      bom: true,
      columns: (header) => header.map(h =>
        h.replace(/^\uFEFF/, '').trim().toLowerCase()
      ),
      skip_empty_lines: true,
      trim: true,
      delimiter,
    }, (err, records) => {
      if (err) return reject(err)

      const tasks = records
        .filter(r => r.title && r.description)
        .map(r => ({
          id: randomUUID(),
          title: r.title.trim(),
          description: r.description.trim(),
          created_at: new Date(),
          updated_at: new Date(),
          completed_at: null,
        }))

      resolve(tasks)
    })
  })
}

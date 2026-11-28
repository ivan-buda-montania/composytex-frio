// Lambda entry point: wires the registration logic to DynamoDB and SES.
import { DynamoDBClient, PutItemCommand, UpdateItemCommand } from '@aws-sdk/client-dynamodb'
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2'
import { createHandler, notificationEmail } from './handler'

const env = (name: string) => {
  const value = process.env[name]
  if (!value) throw new Error(`missing environment variable ${name}`)
  return value
}

const REGISTRATIONS_TABLE = env('REGISTRATIONS_TABLE')
const RATE_LIMIT_TABLE = env('RATE_LIMIT_TABLE')
const NOTIFY_TO = env('NOTIFY_TO')
const NOTIFY_FROM = env('NOTIFY_FROM')
const MAX_ATTEMPTS_PER_HOUR = 5

const dynamo = new DynamoDBClient({})
const ses = new SESv2Client({})

const isConditionFailure = (err: unknown) =>
  (err as { name?: string }).name === 'ConditionalCheckFailedException'

export const handler = createHandler({
  now: () => new Date(),

  async allowAttempt(clientKey, now) {
    const window = now.toISOString().slice(0, 13) // one window per UTC hour
    try {
      await dynamo.send(
        new UpdateItemCommand({
          TableName: RATE_LIMIT_TABLE,
          Key: { key: { S: `${clientKey}#${window}` } },
          UpdateExpression: 'ADD attempts :one SET expiresAt = if_not_exists(expiresAt, :ttl)',
          ConditionExpression: 'attribute_not_exists(attempts) OR attempts < :max',
          ExpressionAttributeValues: {
            ':one': { N: '1' },
            ':max': { N: String(MAX_ATTEMPTS_PER_HOUR) },
            ':ttl': { N: String(Math.floor(now.getTime() / 1000) + 2 * 3600) },
          },
        }),
      )
      return true
    } catch (err) {
      if (isConditionFailure(err)) return false
      throw err
    }
  },

  async saveRegistration(r) {
    try {
      await dynamo.send(
        new PutItemCommand({
          TableName: REGISTRATIONS_TABLE,
          Item: {
            email: { S: r.email },
            source: { S: r.source },
            createdAt: { S: r.createdAt },
            consentText: { S: r.consentText },
            privacyNoticeUrl: { S: r.privacyNoticeUrl },
            privacyNoticeVersion: { S: r.privacyNoticeVersion },
            expiresAt: { N: String(r.expiresAt) },
          },
          ConditionExpression: 'attribute_not_exists(email)',
        }),
      )
      return true
    } catch (err) {
      if (isConditionFailure(err)) return false
      throw err
    }
  },

  async notify(r) {
    const { subject, text } = notificationEmail(r)
    await ses.send(
      new SendEmailCommand({
        FromEmailAddress: NOTIFY_FROM,
        Destination: { ToAddresses: [NOTIFY_TO] },
        ReplyToAddresses: [r.email],
        Content: {
          Simple: {
            Subject: { Data: subject, Charset: 'UTF-8' },
            Body: { Text: { Data: text, Charset: 'UTF-8' } },
          },
        },
      }),
    )
  },
})

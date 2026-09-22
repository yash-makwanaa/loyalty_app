## ACTIVE BONUS FLOW

### Scheduler Service

- In scheduler a job is added to run every 11:59 am.
- On processing the job an event 'EVALUTE_ACTIVE_BONUS' to TOPIC 'REWARD' is fired with the below data.

```
const currentDate = new Date();
currentDate.setHours(23, 59, 59, 999);
event_data: {
        current_date: currentDate.toISOString(),
      },
```

### Connection Service

- Event : 'EVALUTE_ACTIVE_BONUS' is consumed
- On comusing the event all the active connections for all users are calculated and a list is formed ex:

```
update_data : [{
    'connection': 'amazon',
    'points': 5,
    'user_id': 'uuid',
    'account_id': 'uuid'
}]
```

- An event : 'CREDIT_ACTIVE_BONUS' is fired to topic: 'REWARD' with the update_data

### Reward Service

- Event 'CREDIT_ACTIVE_BONUS' is consumed and a batch entry in database is made for the each data in the list.

## CONNCETION BONUS FLOW

### Reward Service

- ${PLAFORM}\_CONNECTED event is consumed for each of the platfrom ex: AMAZON_CONNECTED.
- A database entry is only made if the account is not created or it has apperead for the first time.
- using the following keyword

```
$setOnInsert
```

## DISCONNECT FLOW

### Connection Service

- ${PLAFORM}\_DISCONNECTED event is consumed for each of the platfrom ex: AMAZON_DISCONNECTED.
- The account details for that specific accountId is fetched.
- If same Day activated then the points are calculated from the activated time to the disconnect time ex:

```
time_active = current_date - last_activated
```

- If not same day login then the points are calculated from the start of the same day ex:

```
current_date = new Date()

initial_date = current_date.replace(hour=0, minute=0, second=0, microsecond=0)

time_active = (urrent_date - initial_date)
```
- An event 'SETTLE_DISCONNECT_POINTS' on topic 'REWARD' is fired With the following data:
```
{
  'user_id' : user_id,
  'platform': AMAZON_KEY,
  'points':points,
  'updated_at': DATE,
  'account':account_id
}

``` 
### Reward Service 
- 'SETTLE_DISCONNECT_POINTS' on consuming the event database updation for specific account takes place.

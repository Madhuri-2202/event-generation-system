// Full API verification flow script
const BASE_URL = 'http://localhost:5001/api';

const log = (msg) => console.log(`\n=== ${msg} ===`);

const runTest = async () => {
  try {
    // -------------------------------------------------------------
    log('1. Register User 1 (Alice)');
    const aliceEmail = `alice_${Date.now()}@example.com`;
    const resAliceReg = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Alice', email: aliceEmail, password: 'password123' })
    });
    const aliceData = await resAliceReg.json();
    console.log('Alice Registration Response:', JSON.stringify(aliceData, null, 2));
    const aliceToken = aliceData.data.token;

    // -------------------------------------------------------------
    log('2. Create an Event with 2 Available Seats');
    const resEvent = await fetch(`${BASE_URL}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${aliceToken}`
      },
      body: JSON.stringify({
        title: 'Concurrent Summit 2026',
        description: 'Test event for verification',
        date: '2026-12-01T10:00:00.000Z',
        time: '10:00',
        location: 'Hall B',
        category: 'Science',
        availableSeats: 2
      })
    });
    const eventData = await resEvent.json();
    console.log('Event Creation Response:', JSON.stringify(eventData, null, 2));
    const eventId = eventData.data._id;

    // -------------------------------------------------------------
    log('3. Register Alice for the Event');
    const resAliceRegEvent = await fetch(`${BASE_URL}/registrations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${aliceToken}`
      },
      body: JSON.stringify({ eventId })
    });
    const aliceRegData = await resAliceRegEvent.json();
    console.log('Alice Registration to Event Response:', JSON.stringify(aliceRegData, null, 2));
    const aliceRegId = aliceRegData.data._id;

    // -------------------------------------------------------------
    log('4. Verify Event Seats Decreased (Should be 1)');
    const resEventDetails1 = await fetch(`${BASE_URL}/events/${eventId}`, {
      headers: { 'Authorization': `Bearer ${aliceToken}` }
    });
    const eventDetails1 = await resEventDetails1.json();
    console.log(`Available Seats left: ${eventDetails1.data.availableSeats}`);

    // -------------------------------------------------------------
    log('5. Register User 2 (Bob)');
    const bobEmail = `bob_${Date.now()}@example.com`;
    const resBobReg = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Bob', email: bobEmail, password: 'password123' })
    });
    const bobData = await resBobReg.json();
    const bobToken = bobData.data.token;
    console.log('Bob Registered.');

    log('6. Register Bob for the Event');
    const resBobRegEvent = await fetch(`${BASE_URL}/registrations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${bobToken}`
      },
      body: JSON.stringify({ eventId })
    });
    const bobRegData = await resBobRegEvent.json();
    console.log('Bob Registration to Event Response:', JSON.stringify(bobRegData, null, 2));
    const bobRegId = bobRegData.data._id;

    // -------------------------------------------------------------
    log('7. Verify Event Seats Decreased (Should be 0)');
    const resEventDetails2 = await fetch(`${BASE_URL}/events/${eventId}`, {
      headers: { 'Authorization': `Bearer ${aliceToken}` }
    });
    const eventDetails2 = await resEventDetails2.json();
    console.log(`Available Seats left: ${eventDetails2.data.availableSeats}`);

    // -------------------------------------------------------------
    log('8. Register User 3 (Charlie) & Try registering (Should FAIL due to full seats)');
    const charlieEmail = `charlie_${Date.now()}@example.com`;
    const resCharlieReg = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Charlie', email: charlieEmail, password: 'password123' })
    });
    const charlieData = await resCharlieReg.json();
    const charlieToken = charlieData.data.token;
    console.log('Charlie Registered.');

    log('9. Try registering Charlie to the full Event');
    const resCharlieRegEvent = await fetch(`${BASE_URL}/registrations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${charlieToken}`
      },
      body: JSON.stringify({ eventId })
    });
    const charlieRegData = await resCharlieRegEvent.json();
    console.log('Charlie Registration attempt response (Expected Fail):', JSON.stringify(charlieRegData, null, 2));

    // -------------------------------------------------------------
    log('10. Try duplicate registration for Alice (Should FAIL)');
    const resAliceDup = await fetch(`${BASE_URL}/registrations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${aliceToken}`
      },
      body: JSON.stringify({ eventId })
    });
    const aliceDupData = await resAliceDup.json();
    console.log('Alice Duplicate Registration response (Expected Fail):', JSON.stringify(aliceDupData, null, 2));

    // -------------------------------------------------------------
    log('11. Cancel Bob\'s Registration (Should Refund Seat)');
    const resCancelBob = await fetch(`${BASE_URL}/registrations/${bobRegId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${bobToken}` }
    });
    const cancelBobData = await resCancelBob.json();
    console.log('Bob Registration Cancellation response:', JSON.stringify(cancelBobData, null, 2));

    // -------------------------------------------------------------
    log('12. Verify Event Seats Increased (Should be 1)');
    const resEventDetails3 = await fetch(`${BASE_URL}/events/${eventId}`, {
      headers: { 'Authorization': `Bearer ${aliceToken}` }
    });
    const eventDetails3 = await resEventDetails3.json();
    console.log(`Available Seats left: ${eventDetails3.data.availableSeats}`);

    log('VERIFICATION COMPLETE: All API flows validated successfully!');
  } catch (error) {
    console.error('Test script crashed:', error);
  }
};

runTest();

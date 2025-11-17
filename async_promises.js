function fetchUserData(userId) {
    return new Promise ((resolve, reject) => {
        setTimeout (() => {
            if (userId > 0) {
                resolve ({
                    id: userId,
                    name: `User ${userId}`,
                    email: `user${userId}@gmail.com`,
                    registrationDate: new Date().toISOString().split("T")[0],
                });
            } else {
                reject(new Error("WHAT!!! We have a problem?. Check if your userId is positive to try to solve this problem."));
            }
        }, 1500);
    });
}

function generateUserHTML(userData) {
    return `
        <div>
            <h2>${userData.name}</h2>
            <p>Email: ${userData.email}</p>
            <p>Registration Date: ${userData.registrationDate}</p>
        </div>
    `;
};

function fetchUserPosts(userId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (userId > 0) {
                resolve([
                    { id: 1, title: `Post 1 by User ${userId}`, content: "This is the content of post 1.", userId },
                    { id: 2, title: `Post 2 by User ${userId}`, content: "This is the content of post 2.", userId }
                ]);
            } else {
                reject(new Error("Where in the f#@k are you?"));
            }
        }, 1000);
    });
}

function fetchUserAndPosts(userId) {
    return fetchUserData(userId)
        .then(user => {
            console.log('Found you:', user);
            return fetchUserPosts(user.id).then(posts => {
                return { user, posts };
            });
        })
        .catch(error => {
            console.error('Error in fetching data:', error.message);
            throw error;
        });
}

async function fetchUserAndPostsAsync(userId) {
    try {
        const user = await fetchUserData(userId);
        console.log('Found ya, buddy:', user);

        const posts = await fetchUserPosts(user.id);
        console.log('Got ya posts:', posts);

        return { user, posts };
    } catch (error) {
        console.error('Error in fetching the thingy:', error.message);
    }
    
}

async function fetchMultipleUsers(userIds) {
    const userPromises = userIds.map(userId => fetchUserData(userId).catch(error => {
        console.error(`An error occurred when trying to fetch a user ${userId}: ${error.message}`);
        return null;
    }));

    const users = await Promise.all(userPromises);
    return users.filter(user => user !== null);
}

async function fetchUsersAndPostsInParallel(userIds) {
    const users = await fetchMultipleUsers(userIds);

    const postsPromises = users.map(user => fetchUserPosts(user.id).catch(error => {
        console.error(`Error fetching posts for user ${user.id}:${error.message}`);
        return [];
    }));

    const postsResults = await Promise.all(postsPromises);

    return users.map((user, index) => ({
        user,
        posts: postsResults[index]
    }));
}

async function test() {
    console.log('Lets see if we can fetch this single user:');
    await fetchUserAndPostsAsync(1);

    console.log('How about we try fetching multiple users at once:');
    const multipleUsers = await fetchMultipleUsers([1, 2, -1, 3]);
    console.log('Users that were successfully fetched:', multipleUsers);

    console.log('Now we fetch the users and their posts together:');
    const userAndPosts = await fetchUsersAndPostsInParallel([1, 2, 3]);
    console.log('Users and their posts:', userAndPosts);
}

test();
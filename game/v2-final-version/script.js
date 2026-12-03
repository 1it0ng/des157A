(function () {
    'use strict';
    console.log('reading js');

    /* Variables needed for interface elements in the HTML */
    const monster1 = document.querySelector('#pet0');
    const monster2 = document.querySelector('#pet1');
    const petImgs = [monster1, monster2];
    const messages = document.querySelector('#messages');
    const startBtn = document.querySelector('#start');
    const attackBtn = document.querySelector('#attack');

    // Screens 
    const startScreen = document.querySelector('#startScreen');
    const selectScreen = document.querySelector('#selectScreen');
    const battleScreen = document.querySelector('#battleScreen');
    const playBtn = document.querySelector('#play');

    //pets
    const pets = {
        carl: { name: 'Carl', species: 'CAT', img: 'images/carl.png' },
        somi: { name: 'Somi', species: 'CAT', img: 'images/somi.png' },
        dog: { name: 'Dog', species: 'DOG', img: 'https://place.dog/180/180' },
        bear: { name: 'Bear', species: 'BEAR', img: 'https://placebear.com/180/180' }
    };

    // battle screen
    const petName0 = document.querySelector('#petName0');
    const species0 = document.querySelector('#species0');
    const petName1 = document.querySelector('#petName1');
    const species1 = document.querySelector('#species1');

    // select screen previews
    const preview1 = document.querySelector('#preview1');
    const previewName1 = document.querySelector('#previewName1');
    const preview2 = document.querySelector('#preview2');
    const previewName2 = document.querySelector('#previewName2');

    // ready buttons

    const ready1 = document.querySelector('#ready1');
    const ready2 = document.querySelector('#ready2');
    const status1 = document.querySelector('#status1');
    const status2 = document.querySelector('#status2');

    //  sounds
    const attackSound = document.querySelector('#attackSound');
    const damageSound = document.querySelector('#damageSound');
    const winSound = document.querySelector('#winSound');
    const clickSound = document.querySelector('#clickSound');
    const dodgeSound = document.querySelector('#dodgeSound');

    let attacker;
    let defender;
    let defenderIndex;
    let p1Ready = false;
    let p2Ready = false;

    // holds all the data for game play, including the monsters, their health, the attack values, and the messages for each attack and defense.
    const gameData = {
        monsters: ['carl', 'somi'],
        health: [100, 100],
        attack: [5, 15, 25, 30, 40],
        attackMessage: [
            'a very weak attack! 5 hit points!',
            'a weak attack for only 15 hit points!',
            'an attack of 25 hit points!',
            'a big attack for 30 hit points',
            'a massive attack! woah! 40 hit points!'
        ],
        defendMessage: [
            'no defense, hit!',
            'some defense, partial hit',
            'total defense, no hit!'
        ],
        index: 0
    };


    // this grabs all 4 player 1's tiles at once
    const p1Tiles = document.querySelectorAll('.p1 .petTile');

    // looks through the list and give each tile its own click listener
    for (const tile of p1Tiles) {
        tile.addEventListener('click', function () {
            // how the highlight moves, first remove picked from all 4 tiles and then add picked back only to one that was clicked
            for (const t of p1Tiles) {
                t.className = 'petTile';
            }
            tile.className = 'petTile picked';

            // play the click sound when a tile is clicked
            clickSound.currentTime = 0;
            clickSound.play();

            // read which pet this tile is from
            const pet = tile.getAttribute('data-pet');
            // saves the choice as player 1
            gameData.monsters[0] = pet;
            // looks up the image and name of the pet and puts it in the preview area
            preview1.src = pets[pet].img;
            previewName1.innerHTML = pets[pet].name;
        });
    }

    // same thing as p1Tiles
    const p2Tiles = document.querySelectorAll('.p2 .petTile');

    for (const tile of p2Tiles) {
        tile.addEventListener('click', function () {
            for (const t of p2Tiles) {
                t.className = 'petTile';
            }
            tile.className = 'petTile picked';
            clickSound.currentTime = 0;
            clickSound.play();

            const pet = tile.getAttribute('data-pet');
            gameData.monsters[1] = pet;
            preview2.src = pets[pet].img;
            previewName2.innerHTML = pets[pet].name;
        });
    }

    // hides every screen, then shows the one I pass in
    function showScreen(screen) {
        startScreen.className = 'screen off';
        selectScreen.className = 'screen off';
        battleScreen.className = 'screen off';
        screen.className = 'screen';
    }

    // when play is clicked, it switch to selection screen and play click sound
    playBtn.addEventListener('click', function () {
        showScreen(selectScreen);
        clickSound.currentTime = 0;
        clickSound.play();
    });

    // player 1 is ready
    ready1.addEventListener('click', function () {
        // click sound when ready is clicked
        clickSound.currentTime = 0;
        clickSound.play();
        // remember that player 1 is ready, and update the status to show that player 1 is ready
        p1Ready = true;
        // changes "waiting" to "ready" when player 1 clicks ready
        status1.innerHTML = 'Ready!';
        // ask if the other play is ready too
        checkBothReady();
    });

    // player 2 is ready, code same thing as ready1
    ready2.addEventListener('click', function () {
        clickSound.currentTime = 0;
        clickSound.play();
        p2Ready = true;
        status2.innerHTML = 'Ready!';
        checkBothReady();
    });

    // check both player is ready, if ready, then switch to battle screen and setup the battle screen with the correct images and names of the pets
    function checkBothReady() {
        if (p1Ready && p2Ready) {
            setupBattleScreen();
            showScreen(battleScreen);
        }
    }

    // setup the battle screen with the correct images and names of the pets
    function setupBattleScreen() {
        // loops up each players pet info 
        const pet1 = pets[gameData.monsters[0]];
        const pet2 = pets[gameData.monsters[1]];

        //swaps the images and names of the pets on the battle screen
        //player 1
        monster1.src = pet1.img;
        monster1.alt = pet1.name;
        petName0.innerHTML = pet1.name;
        species0.innerHTML = pet1.species;

        //player 2
        monster2.src = pet2.img;
        monster2.alt = pet2.name;
        petName1.innerHTML = pet2.name;
        species1.innerHTML = pet2.species;
    }

    // this randomly picks who goes first, and then shows the attack button and a message about who goes first
    startBtn.addEventListener('click', function () {
        clickSound.currentTime = 0;
        clickSound.play();
        // randomly pick who goes first, 0 or 1, and save it in the gameData object
        // math.round rounds the number to the nearest whole number, so it will be either 0 or 1
        gameData.index = Math.round(Math.random());
        // replaces the message in the messages div with a message about who goes first, and tells the user to click the attack button to see what happens
        messages.innerHTML = `<p>Get ready! <strong>${pets[gameData.monsters[gameData.index]].name}</strong> was randomly selected to attack first. Click the attack button to see what happens.</p>`;
        // show the attack button
        attackBtn.className = 'showing';
    });

    // when the attack button is clicked, call the monsterAttack function
    attackBtn.addEventListener('click', monsterAttack);


    // this function figures out who is attacking and who's defending this turn, based on whose turn it is.
    function monsterAttack() {

        // if the index is 1, then player 2 is attacking and player 1 is defending. If the index is 0, then player 1 is attacking and player 2 is defending.
        if (gameData.index) {
            attacker = gameData.monsters[1];
            defender = gameData.monsters[0];
            defenderIndex = 0;
        }
        else {
            attacker = gameData.monsters[0];
            defender = gameData.monsters[1];
            defenderIndex = 1;
        }

        // random rolls
        // * 5 give a decimal from 0 up to 5, and Math.floor rounds it down to the nearest whole number, so it will be 0, 1, 2, 3, or 4
        // picks one of the 5 attack strength
        const thisAttack = Math.floor(Math.random() * 5);
        // picks one of the 3 defense outcomes
        const thisdDefense = Math.floor(Math.random() * 3);

        // hide the attack button, so the user can't spam it
        attackBtn.className = 'hidden';

        // plays the attack animation on the attacking monster, based on the random roll of the attack strength
        petImgs[gameData.index].className = `attack${thisAttack}`;
        // play the attack sound
        attackSound.currentTime = 0;
        attackSound.play();
        // put the correct message in the message window
        messages.innerHTML = `<p><strong>${pets[attacker].name}</strong> has completed ${gameData.attackMessage[thisAttack]}</p>`;

        /* wait 2.5 seconds so the CSS attacking animation can finish and the user can
        read the attack message*/
        setTimeout(function () {
            // shows the defense message and plays the defense animation based on the roll of the defense strength
            messages.innerHTML = `<p><strong>${pets[defender].name}</strong> has ${gameData.defendMessage[thisdDefense]}</p>`;
            // put the correct defense animation on the defending monster
            petImgs[defenderIndex].className = `defend${thisdDefense}`;

            /* If there is no defense, update the healthbar of the defending monster by subtracting
            total attack from it's current health. If there was partial defense subtract half the
            health. If a 2 was rolled, nothing happens to the healthbar, because it was total defense. */
            if (thisdDefense == 0) {
                gameData.health[defenderIndex] = gameData.health[defenderIndex] - gameData.attack[thisAttack];
                damageSound.currentTime = 0;
                damageSound.play();
            } else if (thisdDefense == 1) {
                gameData.health[defenderIndex] = gameData.health[defenderIndex] - gameData.attack[thisAttack] / 2;
                damageSound.currentTime = 0;
                damageSound.play();
            } else {
                dodgeSound.currentTime = 0;
                dodgeSound.play();
            }

            // make sure health is a clean whole number
            let health = Math.floor(parseFloat(gameData.health[defenderIndex]));
            // stops health from going negative
            if (health < 0) { health = 0; }
            // Set the width of the healthbar to reflect the correct percentage.
            document.querySelector(`#healthbar${defenderIndex} div`).style.width = `${health}%`;
            // set the number next to the health bar to reflect the correct percentage.
            document.querySelector(`#pethealth${defenderIndex}`).innerHTML = `${health}%`;

            // hands off to the next function to check if the winning condition has been met, and pass in the index of the defending monster and the name of the attacking monster.
            checkWinningCondition(defenderIndex, attacker);
        }, 2500);
    }

    // runs after every defense and decides if someone won or next players turn
    function checkWinningCondition(enemy, attackingMonster) {
        // waits 3 seconds so user can read defense message and give defense animaiton time to finish
        setTimeout(function () {
            // reset animations
            monster1.removeAttribute('class');
            monster2.removeAttribute('class');

            // gets the defense health as a whole number, so it can be compared to 0 to see if the winning condition has been met.
            const health = Math.floor(parseFloat(gameData.health[enemy]));

            // if defense health is 0 or less, the attacker wins
            if (health < 1) {
                // play the winning sound
                winSound.currentTime = 0;
                winSound.play();
                // sets message as winning message
                messages.innerHTML = `<p><strong>${pets[attackingMonster].name}</strong> has won the battle! start another battle</p>`;
                // create button for new battle
                messages.innerHTML += '<button id="reset">Battle Again</button>';
                // refreshes the page when the reset button is clicked, so the game can be played again.
                document.querySelector('#reset').addEventListener('click', function () {
                    location.reload();
                });
                // no winner yet
            } else {
                // flips whose turn it is
                if (gameData.index == 1) {
                    gameData.index = 0;
                } else {
                    gameData.index = 1;
                }
                // updates the message to show whose turn it is now
                messages.innerHTML = `<p>It's now <strong>${pets[gameData.monsters[gameData.index]].name}</strong>'s turn!</p>`;
                //turn on the attack button again, so the other player can attack.
                attackBtn.className = 'showing';
            }
        }, 3000);
    }
})();
# Chameleon Game App

This is a React-based web application for hosting and playing the Chameleon game. The app allows users to host a game, join as players, and participate in a fun and interactive guessing game. The game involves identifying the "Chameleon" among the players based on given clues.

## Features

- **Host a Game**: Users can set up a game by providing their name, selecting a profile picture, and configuring game settings such as game mode, reveal style, timers, and scoring rules.
- **Join a Game**: Players can join an existing game using a unique game ID.
- **Dynamic Views**: Depending on the player's role (host, player, or chameleon), the app provides different views and functionalities.
- **Firebase Integration**: The app uses Firebase for real-time data synchronization and storage, ensuring a seamless multiplayer experience.

## App Structure

The application is structured as follows:

- **client/src/components**: Contains all the React components used in the app.
  - **Chameleon**: Contains components specific to the chameleon role.
    - `ChameleonControls.jsx`: Component for chameleon-specific controls and actions during the game.
    - `ChameleonControls.css`: Styles specific to the chameleon controls component.
  - **ClueBoard**: Manages the display and interaction of clues during the game.
    - `ClueBoard.jsx`: Component for displaying the clue board, allowing players to view and interact with clues.
    - `ClueBoard.css`: Styles specific to the clue board component.
  - **GameRoom**: Manages the game room logic and displays the appropriate view based on the player's role.
    - `GameRoom.jsx`: Main component for the game room, handling data fetching and view rendering.
    - `GameRoom.css`: Styles specific to the game room component.
  - **Host**: Handles the game hosting setup.
    - `HostModal.jsx`: Component for setting up a new game, including form validation and Firebase interactions.
    - `HostModal.css`: Styles specific to the host modal component.
    - `HostControls.jsx`: Component for host-specific controls and actions during the game.
    - `HostControls.css`: Styles specific to the host controls component.
  - **Join**: Manages the joining process for players.
    - `JoinModal.jsx`: Component for joining an existing game, including form validation and Firebase interactions.
    - `JoinModal.css`: Styles specific to the join modal component.
  - **Lobby**: Manages the lobby where players wait before the game starts.
    - `LobbyPage.jsx`: Component for displaying the lobby page, allowing players to join and host a game room
    - `LobbyPage.css`: Styles specific to the lobby page component.
  - **Player**: Manages the player-specific components and interactions.
    - `PlayerBoard.jsx`: Component for displaying the player's board, showing their current status and actions.
    - `PlayerBoard.css`: Styles specific to the player board component.
    - `PlayerControlsMenu.jsx`: the player's control menu, allowing them to perform actions during the game.
    - `PlayerControlsMenu.css`: Styles specific to the player controls menu component.
    - `PlayerControls.jsx`: Component for player-specific controls and actions during the game.
    - `PlayerControls.css`: Styles specific to the player controls component.
  - **ResultsBoard**: Manages the display of game results.
    - `ResultsBoard.jsx`: Component for displaying the results of the game, including scores and winner information.
    - `ResultsBoard.css`: Styles specific to the results board component.
  - **ScoreBoard**: Manages the display of the scoreboard during the game.
    - `ScoreBoard.jsx`: Component for displaying the current scores of all players.
    - `ScoreBoard.css`: Styles specific to the scoreboard component.
  - **TopicCard**: Manages the display of topic cards during the game.
    - `TopicCard.jsx`: Component for displaying a topic card, showing the current topic and related information.
    - `TopicCard.css`: Styles specific to the topic card component.
  - **Views**: Contains different views for the game.
    - `HostView.jsx`: View for the host to manage the game.
    - `HostView.css`: Styles specific to the host view component.
    - `PlayerView.jsx`: View for regular players.
    - `PlayerView.css`: Styles specific to the player view component.
    - `ChameleonView.jsx`: View for the player assigned as the chameleon.
    - `ChameleonView.css`: Styles specific to the chameleon view component.
  - **VotingBoard**: Manages the voting process during the game.
    - `VotingBoard.jsx`: Component for displaying the voting interface, allowing players to cast their votes.
    - `VotingBoard.css`: Styles specific to the voting board component.

- **client/src/config**: Contains configuration files for Firebase.
  - `firebaseConfig.js`: Firebase configuration and initialization.

- **client/src/assets**: Contains static assets such as images used in the app.

## Getting Started

To run the app locally, follow these steps:

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd chameleon-game-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up Firebase**:
   - Create a Firebase project and configure Firestore and Storage.
   - Update `firebaseConfig.js` with your Firebase project's configuration details.

4. **Run the app**:
   ```bash
   npm start
   ```

5. **Access the app**:
   - Open your browser and navigate to `http://localhost:3000`.

## Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue for any bugs or feature requests.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

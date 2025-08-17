// Modern Chess Game Logic
class ChessGame {
    constructor() {
        this.board = this.createBoard();
        this.currentPlayer = 'white';
        this.selectedPiece = null;
        this.selectedSquare = null;
        this.validMoves = [];
        this.gameOver = false;
        this.capturedPieces = { white: [], black: [] };
        
        this.initializeGame();
        this.setupEventListeners();
    }
    
    createBoard() {
        // Create 8x8 board
        const board = [];
        for (let row = 0; row < 8; row++) {
            const rowArray = [];
            for (let col = 0; col < 8; col++) {
                rowArray.push({
                    piece: null,
                    row: row,
                    col: col,
                    color: (row + col) % 2 === 0 ? 'light' : 'dark'
                });
            }
            board.push(rowArray);
        }
        return board;
    }
    
    initializeGame() {
        // Set up pawns
        for (let col = 0; col < 8; col++) {
            this.board[1][col].piece = { type: 'pawn', color: 'black', symbol: '♟' };
            this.board[6][col].piece = { type: 'pawn', color: 'white', symbol: '♙' };
        }
        
        // Set up other pieces
        const backRow = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
        const blackSymbols = ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'];
        const whiteSymbols = ['♖', '♘', '♗', '♕', '♔', '♗', '♘', '♖'];
        
        for (let col = 0; col < 8; col++) {
            this.board[0][col].piece = { type: backRow[col], color: 'black', symbol: blackSymbols[col] };
            this.board[7][col].piece = { type: backRow[col], color: 'white', symbol: whiteSymbols[col] };
        }
        
        this.renderBoard();
        this.updateStatus();
    }
    
    renderBoard() {
        const boardElement = document.getElementById('chess-board');
        boardElement.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = this.board[row][col];
                const squareElement = document.createElement('div');
                squareElement.className = `square ${square.color}`;
                squareElement.dataset.row = row;
                squareElement.dataset.col = col;
                
                if (square.piece) {
                    const pieceElement = document.createElement('div');
                    pieceElement.className = `piece ${square.piece.color}`;
                    pieceElement.textContent = square.piece.symbol;
                    pieceElement.dataset.type = square.piece.type;
                    squareElement.appendChild(pieceElement);
                }
                
                boardElement.appendChild(squareElement);
            }
        }
    }
    
    isInCheck(color) {
        // Find the king
        let kingRow, kingCol;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col].piece;
                if (piece && piece.type === 'king' && piece.color === color) {
                    kingRow = row;
                    kingCol = col;
                    break;
                }
            }
        }
        
        if (kingRow === undefined) return false;
        
        // Check if any opponent piece can attack the king
        const opponentColor = color === 'white' ? 'black' : 'white';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col].piece;
                if (piece && piece.color === opponentColor) {
                    const moves = this.calculateRawMoves(row, col);
                    for (const move of moves) {
                        if (move.row === kingRow && move.col === kingCol) {
                            return true;
                        }
                    }
                }
            }
        }
        
        return false;
    }
    
    calculateRawMoves(row, col) {
        // Calculate moves without considering check
        const piece = this.board[row][col].piece;
        if (!piece) return [];
        
        const moves = [];
        
        switch (piece.type) {
            case 'pawn':
                this.calculateRawPawnMoves(row, col, moves);
                break;
            case 'rook':
                this.calculateRawRookMoves(row, col, moves);
                break;
            case 'knight':
                this.calculateRawKnightMoves(row, col, moves);
                break;
            case 'bishop':
                this.calculateRawBishopMoves(row, col, moves);
                break;
            case 'queen':
                this.calculateRawQueenMoves(row, col, moves);
                break;
            case 'king':
                this.calculateRawKingMoves(row, col, moves);
                break;
        }
        
        return moves;
    }
    
    calculateRawPawnMoves(row, col, moves) {
        const direction = this.board[row][col].piece.color === 'white' ? -1 : 1;
        const startRow = this.board[row][col].piece.color === 'white' ? 6 : 1;
        
        // Move forward one square
        if (this.isInBounds(row + direction, col) &&
            !this.board[row + direction][col].piece) {
            moves.push({ row: row + direction, col: col });
            
            // Move forward two squares from starting position
            if (row === startRow &&
                !this.board[row + 2 * direction][col].piece) {
                moves.push({ row: row + 2 * direction, col: col });
            }
        }
        
        // Capture diagonally
        const captureCols = [col - 1, col + 1];
        for (const captureCol of captureCols) {
            if (this.isInBounds(row + direction, captureCol) &&
                this.board[row + direction][captureCol].piece &&
                this.board[row + direction][captureCol].piece.color !== this.board[row][col].piece.color) {
                moves.push({ row: row + direction, col: captureCol });
            }
        }
    }
    
    calculateRawRookMoves(row, col, moves) {
        // Horizontal and vertical directions
        const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
        
        for (const [dRow, dCol] of directions) {
            let newRow = row + dRow;
            let newCol = col + dCol;
            
            while (this.isInBounds(newRow, newCol)) {
                if (!this.board[newRow][newCol].piece) {
                    // Empty square
                    moves.push({ row: newRow, col: newCol });
                } else {
                    // Occupied square
                    if (this.board[newRow][newCol].piece.color !== this.board[row][col].piece.color) {
                        // Enemy piece, can capture
                        moves.push({ row: newRow, col: newCol });
                    }
                    // Stop in either case
                    break;
                }
                
                newRow += dRow;
                newCol += dCol;
            }
        }
    }
    
    calculateRawKnightMoves(row, col, moves) {
        const knightMoves = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        
        for (const [dRow, dCol] of knightMoves) {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isInBounds(newRow, newCol)) {
                if (!this.board[newRow][newCol].piece ||
                    this.board[newRow][newCol].piece.color !== this.board[row][col].piece.color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
    }
    
    calculateRawBishopMoves(row, col, moves) {
        // Diagonal directions
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        
        for (const [dRow, dCol] of directions) {
            let newRow = row + dRow;
            let newCol = col + dCol;
            
            while (this.isInBounds(newRow, newCol)) {
                if (!this.board[newRow][newCol].piece) {
                    // Empty square
                    moves.push({ row: newRow, col: newCol });
                } else {
                    // Occupied square
                    if (this.board[newRow][newCol].piece.color !== this.board[row][col].piece.color) {
                        // Enemy piece, can capture
                        moves.push({ row: newRow, col: newCol });
                    }
                    // Stop in either case
                    break;
                }
                
                newRow += dRow;
                newCol += dCol;
            }
        }
    }
    
    calculateRawQueenMoves(row, col, moves) {
        // Queen moves like rook + bishop
        this.calculateRawRookMoves(row, col, moves);
        this.calculateRawBishopMoves(row, col, moves);
    }
    
    calculateRawKingMoves(row, col, moves) {
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        for (const [dRow, dCol] of directions) {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isInBounds(newRow, newCol)) {
                if (!this.board[newRow][newCol].piece ||
                    this.board[newRow][newCol].piece.color !== this.board[row][col].piece.color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
    }
    
    setupEventListeners() {
        const boardElement = document.getElementById('chess-board');
        boardElement.addEventListener('click', (e) => {
            const squareElement = e.target.closest('.square');
            if (squareElement && !this.gameOver) {
                const row = parseInt(squareElement.dataset.row);
                const col = parseInt(squareElement.dataset.col);
                this.handleSquareClick(row, col);
            }
        });
        
        document.getElementById('new-game').addEventListener('click', () => {
            this.resetGame();
        });
        
        document.getElementById('undo-move').addEventListener('click', () => {
            // For simplicity, we'll just reset for now
            // In a full implementation, this would undo the last move
            this.resetGame();
        });
    }
    
    handleSquareClick(row, col) {
        const square = this.board[row][col];
        
        // If a piece is already selected
        if (this.selectedPiece) {
            // Check if the clicked square is a valid move
            const isValidMove = this.validMoves.some(move => 
                move.row === row && move.col === col
            );
            
            if (isValidMove) {
                this.movePiece(this.selectedSquare.row, this.selectedSquare.col, row, col);
                this.clearSelection();
                return;
            }
            
            // If clicking on another piece of the same player, select that piece instead
            if (square.piece && square.piece.color === this.currentPlayer) {
                this.selectPiece(row, col);
                return;
            }
            
            // Otherwise, clear selection
            this.clearSelection();
        }
        
        // If no piece is selected, select this piece if it belongs to current player
        if (square.piece && square.piece.color === this.currentPlayer) {
            this.selectPiece(row, col);
        }
    }
    
    selectPiece(row, col) {
        // Clear previous selection
        this.clearSelection();
        
        this.selectedPiece = this.board[row][col].piece;
        this.selectedSquare = { row, col };
        
        // Highlight selected square
        const squareElement = document.querySelector(`.square[data-row="${row}"][data-col="${col}"]`);
        if (squareElement) {
            squareElement.classList.add('selected');
        }
        
        // Calculate and highlight valid moves
        this.validMoves = this.calculateValidMoves(row, col);
        this.highlightValidMoves();
    }
    
    clearSelection() {
        // Remove selection highlight
        const selectedSquare = document.querySelector('.square.selected');
        if (selectedSquare) {
            selectedSquare.classList.remove('selected');
        }
        
        // Remove valid move highlights
        document.querySelectorAll('.square.valid-move, .square.valid-capture').forEach(square => {
            square.classList.remove('valid-move', 'valid-capture');
        });
        
        this.selectedPiece = null;
        this.selectedSquare = null;
        this.validMoves = [];
    }
    
    highlightValidMoves() {
        this.validMoves.forEach(move => {
            const squareElement = document.querySelector(`.square[data-row="${move.row}"][data-col="${move.col}"]`);
            if (squareElement) {
                if (this.board[move.row][move.col].piece) {
                    squareElement.classList.add('valid-capture');
                } else {
                    squareElement.classList.add('valid-move');
                }
            }
        });
    }
    
    calculateValidMoves(row, col) {
        const piece = this.board[row][col].piece;
        if (!piece) return [];
        
        // If the king is in check, only allow moves that get the king out of check
        if (this.isInCheck(this.currentPlayer)) {
            return this.calculateMovesOutOfCheck(row, col);
        }
        
        const moves = [];
        
        switch (piece.type) {
            case 'pawn':
                this.calculatePawnMoves(row, col, moves);
                break;
            case 'rook':
                this.calculateRookMoves(row, col, moves);
                break;
            case 'knight':
                this.calculateKnightMoves(row, col, moves);
                break;
            case 'bishop':
                this.calculateBishopMoves(row, col, moves);
                break;
            case 'queen':
                this.calculateQueenMoves(row, col, moves);
                break;
            case 'king':
                this.calculateKingMoves(row, col, moves);
                break;
        }
        
        // Filter moves that would put the king in check
        return moves.filter(move => !this.wouldMovePutKingInCheck(row, col, move.row, move.col));
    }
    
    calculateMovesOutOfCheck(row, col) {
        const piece = this.board[row][col].piece;
        if (!piece || piece.color !== this.currentPlayer) return [];
        
        // Only the piece that can get the king out of check can move
        const moves = [];
        
        // 1. Capture the checking piece
        // 2. Block the check
        // 3. Move the king
        
        if (piece.type === 'king') {
            this.calculateKingMoves(row, col, moves);
            return moves.filter(move => !this.wouldMovePutKingInCheck(row, col, move.row, move.col));
        }
        
        // For other pieces, calculate if they can capture the checking piece or block
        return [];
    }
    
    wouldMovePutKingInCheck(fromRow, fromCol, toRow, toCol) {
        // Temporarily make the move
        const originalPiece = this.board[toRow][toCol].piece;
        const movingPiece = this.board[fromRow][fromCol].piece;
        
        this.board[toRow][toCol].piece = movingPiece;
        this.board[fromRow][fromCol].piece = null;
        
        // Check if the king is in check after the move
        const inCheck = this.isInCheck(this.currentPlayer);
        
        // Restore the original position
        this.board[fromRow][fromCol].piece = movingPiece;
        this.board[toRow][toCol].piece = originalPiece;
        
        return inCheck;
    }
    
    calculatePawnMoves(row, col, moves) {
        const direction = this.currentPlayer === 'white' ? -1 : 1;
        const startRow = this.currentPlayer === 'white' ? 6 : 1;
        
        // Move forward one square
        if (this.isInBounds(row + direction, col) && 
            !this.board[row + direction][col].piece) {
            moves.push({ row: row + direction, col: col });
            
            // Move forward two squares from starting position
            if (row === startRow && 
                !this.board[row + 2 * direction][col].piece) {
                moves.push({ row: row + 2 * direction, col: col });
            }
        }
        
        // Capture diagonally
        const captureCols = [col - 1, col + 1];
        for (const captureCol of captureCols) {
            if (this.isInBounds(row + direction, captureCol) &&
                this.board[row + direction][captureCol].piece &&
                this.board[row + direction][captureCol].piece.color !== this.currentPlayer) {
                moves.push({ row: row + direction, col: captureCol });
            }
        }
    }
    
    calculateRookMoves(row, col, moves) {
        // Horizontal and vertical directions
        const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
        
        for (const [dRow, dCol] of directions) {
            let newRow = row + dRow;
            let newCol = col + dCol;
            
            while (this.isInBounds(newRow, newCol)) {
                if (!this.board[newRow][newCol].piece) {
                    // Empty square
                    moves.push({ row: newRow, col: newCol });
                } else {
                    // Occupied square
                    if (this.board[newRow][newCol].piece.color !== this.currentPlayer) {
                        // Enemy piece, can capture
                        moves.push({ row: newRow, col: newCol });
                    }
                    // Stop in either case
                    break;
                }
                
                newRow += dRow;
                newCol += dCol;
            }
        }
    }
    
    calculateKnightMoves(row, col, moves) {
        const knightMoves = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        
        for (const [dRow, dCol] of knightMoves) {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isInBounds(newRow, newCol)) {
                if (!this.board[newRow][newCol].piece || 
                    this.board[newRow][newCol].piece.color !== this.currentPlayer) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
    }
    
    calculateBishopMoves(row, col, moves) {
        // Diagonal directions
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        
        for (const [dRow, dCol] of directions) {
            let newRow = row + dRow;
            let newCol = col + dCol;
            
            while (this.isInBounds(newRow, newCol)) {
                if (!this.board[newRow][newCol].piece) {
                    // Empty square
                    moves.push({ row: newRow, col: newCol });
                } else {
                    // Occupied square
                    if (this.board[newRow][newCol].piece.color !== this.currentPlayer) {
                        // Enemy piece, can capture
                        moves.push({ row: newRow, col: newCol });
                    }
                    // Stop in either case
                    break;
                }
                
                newRow += dRow;
                newCol += dCol;
            }
        }
    }
    
    calculateQueenMoves(row, col, moves) {
        // Queen moves like rook + bishop
        this.calculateRookMoves(row, col, moves);
        this.calculateBishopMoves(row, col, moves);
    }
    
    calculateKingMoves(row, col, moves) {
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        for (const [dRow, dCol] of directions) {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isInBounds(newRow, newCol)) {
                if (!this.board[newRow][newCol].piece || 
                    this.board[newRow][newCol].piece.color !== this.currentPlayer) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
    }
    
    isInBounds(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }
    
    movePiece(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol].piece;
        const targetPiece = this.board[toRow][toCol].piece;
        
        // Capture piece if exists
        if (targetPiece) {
            // Check if trying to capture the king (illegal move)
            if (targetPiece.type === 'king') {
                alert("Illegal move! You cannot capture the king.");
                return;
            }
            
            this.capturedPieces[targetPiece.color].push(targetPiece);
            this.updateCapturedPieces();
        }
        
        // Move piece
        this.board[toRow][toCol].piece = piece;
        this.board[fromRow][fromCol].piece = null;
        
        // Pawn promotion (simplified)
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            this.board[toRow][toCol].piece = {
                type: 'queen',
                color: piece.color,
                symbol: piece.color === 'white' ? '♕' : '♛'
            };
        }
        
        // Check if the move put the opponent's king in check
        const opponent = this.currentPlayer === 'white' ? 'black' : 'white';
        if (this.isInCheck(opponent)) {
            // In a full implementation, we would check for checkmate here
        }
        
        // Switch player
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.updateStatus();
        this.renderBoard();
    }
    
    updateStatus() {
        const statusElement = document.getElementById('status-message');
        if (this.gameOver) {
            statusElement.textContent = "Game Over!";
        } else {
            statusElement.textContent = `${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)}'s turn`;
        }
        
        // Update player highlights
        document.querySelectorAll('.player').forEach(player => {
            player.classList.remove('active');
        });
        
        const playerClass = this.currentPlayer === 'white' ? '.white-player' : '.black-player';
        const activePlayer = document.querySelector(playerClass);
        if (activePlayer) {
            activePlayer.classList.add('active');
        }
    }
    
    updateCapturedPieces() {
        const whiteCaptured = document.querySelector('.white-captured');
        const blackCaptured = document.querySelector('.black-captured');
        
        if (whiteCaptured) {
            whiteCaptured.innerHTML = '<h3>Captured by White</h3>' + 
                this.capturedPieces.black.map(piece => piece.symbol).join(' ');
        }
        
        if (blackCaptured) {
            blackCaptured.innerHTML = '<h3>Captured by Black</h3>' + 
                this.capturedPieces.white.map(piece => piece.symbol).join(' ');
        }
    }
    
    resetGame() {
        this.board = this.createBoard();
        this.currentPlayer = 'white';
        this.selectedPiece = null;
        this.selectedSquare = null;
        this.validMoves = [];
        this.gameOver = false;
        this.capturedPieces = { white: [], black: [] };
        
        this.initializeGame();
        this.updateCapturedPieces();
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const chessGame = new ChessGame();
});
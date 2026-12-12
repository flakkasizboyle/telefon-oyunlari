
        const BOARD_SIZE = 16;

        // ==========================================
        // 1. SES MOTORU (Web Audio API)
        // ==========================================
        class SoundFX {
            constructor() {
                this.ctx = null;
                this.muted = false;
            }
            init() {
                if (!this.ctx) {
                    const AudioContext = window.AudioContext || window.webkitAudioContext;
                    this.ctx = new AudioContext();
                }
                if (this.ctx.state === 'suspended') this.ctx.resume();
            }
            playMove() {
                if (this.muted) return;
                this.init();
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(220, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.08);
                gain.gain.setValueAtTime(0.16, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.08);
            }
            playCoin() {
                if (this.muted) return;
                this.init();
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(980, this.ctx.currentTime);
                osc.frequency.setValueAtTime(1320, this.ctx.currentTime + 0.07);
                gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.22);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.22);
            }
            playBullet() {
                if (this.muted) return;
                this.init();
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(860, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.13);
                gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.13);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.13);
            }
            playBoomerang() {
                if (this.muted) return;
                this.init();
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(290, this.ctx.currentTime);
                osc.frequency.linearRampToValueAtTime(640, this.ctx.currentTime + 0.18);
                osc.frequency.linearRampToValueAtTime(270, this.ctx.currentTime + 0.36);
                gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.36);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.36);
            }
            playRocket() {
                if (this.muted) return;
                this.init();
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(175, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(510, this.ctx.currentTime + 0.2);
                gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.2);
            }
            playExplosion() {
                if (this.muted) return;
                this.init();
                const bufferSize = this.ctx.sampleRate * 0.32;
                const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.09));
                }
                const noise = this.ctx.createBufferSource();
                noise.buffer = buffer;
                const filter = this.ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(460, this.ctx.currentTime);
                const gain = this.ctx.createGain();
                gain.gain.setValueAtTime(0.36, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.32);
                noise.connect(filter);
                filter.connect(gain);
                gain.connect(this.ctx.destination);
                noise.start();
            }
            playHit() {
                if (this.muted) return;
                this.init();
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'square';
                osc.frequency.setValueAtTime(150, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(60, this.ctx.currentTime + 0.08);
                gain.gain.setValueAtTime(0.16, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.08);
            }
        }
        const sfx = new SoundFX();

        // ==========================================
        // 2. TAŞ, EKONOMİ VE SİLAH TANIMLARI
        // ==========================================
        const PIECE_TYPES = {
            PAWN: {
                key: 'PAWN', name: 'Piyon', whiteChar: '♙', blackChar: '♟',
                maxHp: 40, range: 1, cost: 30, reward: 25,
                weaponName: '🔫 Tek Kurşun', weaponType: 'BULLET', damage: 25,
                statsLabel: '🔫 Kurşun • Mzl: 1 • 25 Hsr'
            },
            KNIGHT: {
                key: 'KNIGHT', name: 'At', whiteChar: '♘', blackChar: '♞',
                maxHp: 80, range: 2, cost: 60, reward: 45,
                weaponName: '🪃 Bumerang', weaponType: 'BOOMERANG', damage: 25,
                statsLabel: '🪃 Bumerang • Mzl: 2 • 25 Hsr'
            },
            BISHOP: {
                key: 'BISHOP', name: 'Fil', whiteChar: '♗', blackChar: '♝',
                maxHp: 80, range: 3, cost: 70, reward: 50,
                weaponName: '🚀 Füze', weaponType: 'MISSILE', damage: 40,
                statsLabel: '🚀 Füze • Mzl: 3 • 40 Hsr'
            },
            ROOK: {
                key: 'ROOK', name: 'Kale', whiteChar: '♖', blackChar: '♜',
                maxHp: 120, range: 3, cost: 90, reward: 65,
                weaponName: '💣 Bomba (Havadan)', weaponType: 'BOMB', damage: 15,
                statsLabel: '💣 Bomba • Mzl: 3 • 15 Alan'
            },
            QUEEN: {
                key: 'QUEEN', name: 'Vezir', whiteChar: '♕', blackChar: '♛',
                maxHp: 150, range: 4, cost: 150, reward: 100,
                weaponName: '🔥 3 Füze + 1 Bomba', weaponType: 'QUEEN_BARRAGE', damage: 20,
                statsLabel: '🔥 3 Füze+1 Bomba • Mzl: 4'
            },
            KING: {
                key: 'KING', name: 'Şah', whiteChar: '♔', blackChar: '♚',
                maxHp: 220, range: 1, cost: 9999, reward: 150,
                weaponName: '👑 Tabanca', weaponType: 'BULLET', damage: 30,
                statsLabel: '👑 Tabanca • Mzl: 1 • 30 Hsr'
            }
        };

        // ==========================================
        // 3. 16x16 TAKTİKSEL OYUN MOTORU
        // ==========================================
        class Satranc2Game {
            constructor() {
                this.canvas = document.getElementById('gameCanvas');
                this.ctx = this.canvas.getContext('2d');
                this.boardWrapper = document.getElementById('boardWrapper');
                this.boardContainer = document.getElementById('boardContainer');
                this.tileSize = 32;

                this.board = [];
                this.obstacles = []; // null | 'LOW' (Alçak Siper) | 'HIGH' (Yüksek Engel)
                this.turn = 'white';
                this.turnNumber = 1;
                this.gameOver = false;

                this.gold = { white: 100, black: 100 };
                this.buyingType = null;

                this.selectedPiece = null;
                this.mode = 'MOVE'; // 'MOVE' | 'FIRE' | 'DEPLOY'
                this.hasMovedThisTurn = false;
                this.activeUnitThisTurn = null;
                this.validMoves = [];
                this.validFireTargets = [];
                this.hoverTile = null;

                this.isAnimating = false;
                this.projectiles = [];
                this.particles = [];
                this.floatingTexts = [];
                this.explosions = [];
                this.shakeTimer = 0;

                this.setupEvents();
                this.resizeCanvas();
                this.initGame();
                this.loop();
            }

            resizeCanvas() {
                const wrapRect = this.boardWrapper.getBoundingClientRect();
                const maxW = Math.min(window.innerWidth * 0.96, wrapRect.width);
                const maxH = Math.min(window.innerHeight * 0.65, wrapRect.height);
                const boardPx = Math.max(256, Math.floor(Math.min(maxW, maxH)));

                this.boardContainer.style.width = `${boardPx}px`;
                this.boardContainer.style.height = `${boardPx}px`;

                const dpr = window.devicePixelRatio || 1;
                this.canvas.width = boardPx * dpr;
                this.canvas.height = boardPx * dpr;
                this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                this.tileSize = boardPx / BOARD_SIZE;
            }

            initGame() {
                this.board = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(null));
                this.obstacles = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(null));

                this.turn = 'white';
                this.turnNumber = 1;
                this.gameOver = false;
                this.gold = { white: 100, black: 100 };
                this.buyingType = null;

                this.selectedPiece = null;
                this.mode = 'MOVE';
                this.hasMovedThisTurn = false;
                this.activeUnitThisTurn = null;
                this.validMoves = [];
                this.validFireTargets = [];
                this.isAnimating = false;
                this.projectiles = [];
                this.particles = [];
                this.floatingTexts = [];
                this.explosions = [];

                // Klasik 16 taş düzeni (8 Piyon, 2 Kale, 2 At, 2 Fil, 1 Vezir, 1 Şah)
                // 16x16 tahtanın ortalanmış sütunlarına (4..11) yerleştirilir
                const classicBackRow = ['ROOK', 'KNIGHT', 'BISHOP', 'QUEEN', 'KING', 'BISHOP', 'KNIGHT', 'ROOK'];
                const startCols = [4, 5, 6, 7, 8, 9, 10, 11];

                for (let i = 0; i < 8; i++) {
                    const c = startCols[i];
                    // Siyah (Üst: Satır 0 ve 1)
                    this.board[0][c] = this.createPiece(classicBackRow[i], 'black', 0, c);
                    this.board[1][c] = this.createPiece('PAWN', 'black', 1, c);

                    // Beyaz (Alt: Satır 15 ve 14)
                    this.board[15][c] = this.createPiece(classicBackRow[i], 'white', 15, c);
                    this.board[14][c] = this.createPiece('PAWN', 'white', 14, c);
                }

                // Orta bölgeye (Satır 4..11 arası) rastgele Alçak Siper ve Yüksek Engeller yerleştir
                this.generateRandomObstacles();

                document.getElementById('gameOverOverlay').classList.add('hidden');
                this.resizeCanvas();
                this.setStatusMsg('⚔️ 16x16 Savaş başladı! 16 taş ile başla, siperleri kullan, altınla takviye çağır.');
                this.updateUI();
            }

            generateRandomObstacles() {
                // Orta alan: Satır 4 ile 11 arası (ilk 4 ve son 4 sıra tamamen açık kalır)
                for (let r = 4; r <= 11; r++) {
                    for (let c = 0; c < BOARD_SIZE; c++) {
                        // Ana geçiş koridorlarını açık tut
                        if (c === 5 || c === 7 || c === 8 || c === 10) continue;

                        const roll = Math.random();
                        if (roll < 0.14) {
                            this.obstacles[r][c] = 'LOW';  // Alçak Siper (Kurşun durdurur, bomba aşar)
                        } else if (roll < 0.22) {
                            this.obstacles[r][c] = 'HIGH'; // Yüksek Engel (Kurşun VE bombayı durdurur)
                        }
                    }
                }
            }

            createPiece(typeKey, color, row, col) {
                const def = PIECE_TYPES[typeKey];
                return {
                    id: `${color}_${typeKey}_${row}_${col}_${Math.random().toString(36).slice(2, 6)}`,
                    type: typeKey,
                    def,
                    color,
                    row,
                    col,
                    hp: def.maxHp,
                    maxHp: def.maxHp
                };
            }

            setupEvents() {
                window.addEventListener('resize', () => this.resizeCanvas());
                window.addEventListener('orientationchange', () => setTimeout(() => this.resizeCanvas(), 120));

                const getTileFromEvent = (e) => {
                    const rect = this.canvas.getBoundingClientRect();
                    const clientX = e.touches && e.touches.length ? e.touches[0].clientX : e.clientX;
                    const clientY = e.touches && e.touches.length ? e.touches[0].clientY : e.clientY;
                    const x = clientX - rect.left;
                    const y = clientY - rect.top;
                    const col = Math.floor(x / (rect.width / BOARD_SIZE));
                    const row = Math.floor(y / (rect.height / BOARD_SIZE));
                    if (this.isInside(row, col)) return { row, col };
                    return null;
                };

                this.canvas.addEventListener('mousemove', (e) => {
                    this.hoverTile = getTileFromEvent(e);
                });

                this.canvas.addEventListener('mouseleave', () => {
                    this.hoverTile = null;
                });

                this.canvas.addEventListener('click', (e) => {
                    const tile = getTileFromEvent(e);
                    if (tile) {
                        this.hoverTile = tile;
                        this.handleTileClick(tile.row, tile.col);
                    }
                });

                // Asker Satın Alma Butonları
                document.querySelectorAll('.shop-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        if (this.turn !== 'white' || this.isAnimating || this.gameOver) return;
                        if (this.hasMovedThisTurn) {
                            this.setStatusMsg('⚠️ Bu tur zaten taş oynattın! Önce turu bitir.');
                            return;
                        }
                        const typeKey = btn.getAttribute('data-buy');
                        const def = PIECE_TYPES[typeKey];
                        if (this.gold.white < def.cost) {
                            this.setStatusMsg(`❌ Yetersiz altın! ${def.name} için ${def.cost}💰 gerekli.`);
                            return;
                        }

                        if (this.mode === 'DEPLOY' && this.buyingType === typeKey) {
                            this.buyingType = null;
                            this.mode = 'MOVE';
                            this.setStatusMsg('İkmal yerleştirme iptal edildi.');
                        } else {
                            this.selectedPiece = null;
                            this.validMoves = [];
                            this.validFireTargets = [];
                            this.buyingType = typeKey;
                            this.mode = 'DEPLOY';
                            this.setStatusMsg(`🛒 ${def.name} (${def.cost}💰) seçildi! En alttaki 4 sıradan boş bir kareye dokun.`);
                        }
                        this.updateUI();
                    });
                });

                document.getElementById('moveModeBtn').addEventListener('click', () => {
                    if (this.selectedPiece && !this.hasMovedThisTurn) {
                        this.buyingType = null;
                        this.mode = 'MOVE';
                        this.updateUI();
                    }
                });

                document.getElementById('fireModeBtn').addEventListener('click', () => {
                    if (this.selectedPiece && this.selectedPiece.color === 'white') {
                        this.buyingType = null;
                        this.mode = 'FIRE';
                        this.validFireTargets = this.getValidFireTargets(this.selectedPiece);
                        this.updateUI();
                    }
                });

                document.getElementById('endTurnTopBtn').addEventListener('click', () => {
                    if (this.turn === 'white' && !this.isAnimating && !this.gameOver) {
                        this.setStatusMsg('⏭ Tur sonlandırıldı.');
                        this.endTurn();
                    }
                });

                document.getElementById('restartBtn').addEventListener('click', () => this.initGame());
                document.getElementById('playAgainBtn').addEventListener('click', () => this.initGame());

                document.getElementById('soundToggleBtn').addEventListener('click', (e) => {
                    sfx.muted = !sfx.muted;
                    e.target.textContent = sfx.muted ? '🔇' : '🔊';
                });

                document.getElementById('helpBtn').addEventListener('click', () => {
                    document.getElementById('helpModal').classList.remove('hidden');
                });

                document.getElementById('closeHelpBtn').addEventListener('click', () => {
                    document.getElementById('helpModal').classList.add('hidden');
                });
            }

            isInside(r, c) {
                return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
            }

            // Sadece kendi ilk 4 sırasına (Beyaz için satır 12,13,14,15; Siyah için satır 0,1,2,3) yerleştirme izni
            isDeployZone(color, row) {
                return color === 'white' ? (row >= 12 && row <= 15) : (row >= 0 && row <= 3);
            }

            getValidMoves(piece) {
                const moves = [];
                const { row: r, col: c, type, color } = piece;
                const dir = color === 'white' ? -1 : 1;

                const addIfValid = (nr, nc) => {
                    if (!this.isInside(nr, nc)) return false;
                    if (this.obstacles[nr][nc] !== null) return false;

                    const target = this.board[nr][nc];
                    if (!target) {
                        moves.push({ row: nr, col: nc });
                        return true;
                    } else if (target.color !== color) {
                        moves.push({ row: nr, col: nc, isCapture: true });
                        return false;
                    }
                    return false;
                };

                if (type === 'PAWN') {
                    if (this.isInside(r + dir, c) && !this.obstacles[r + dir][c] && !this.board[r + dir][c]) {
                        moves.push({ row: r + dir, col: c });
                        const isStartRow = color === 'white' ? (r === 14) : (r === 1);
                        if (isStartRow && this.isInside(r + 2 * dir, c) && !this.obstacles[r + 2 * dir][c] && !this.board[r + 2 * dir][c]) {
                            moves.push({ row: r + 2 * dir, col: c });
                        }
                    }
                    for (const dc of [-1, 1]) {
                        if (this.isInside(r + dir, c + dc) && !this.obstacles[r + dir][c + dc]) {
                            const target = this.board[r + dir][c + dc];
                            if (target && target.color !== color) {
                                moves.push({ row: r + dir, col: c + dc, isCapture: true });
                            }
                        }
                    }
                } else if (type === 'KNIGHT') {
                    const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
                    for (const [dr, dc] of jumps) addIfValid(r + dr, c + dc);
                } else if (type === 'KING') {
                    for (let dr = -1; dr <= 1; dr++) {
                        for (let dc = -1; dc <= 1; dc++) {
                            if (dr !== 0 || dc !== 0) addIfValid(r + dr, c + dc);
                        }
                    }
                } else {
                    const dirs = [];
                    if (type === 'ROOK' || type === 'QUEEN') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
                    if (type === 'BISHOP' || type === 'QUEEN') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
                    for (const [dr, dc] of dirs) {
                        let nr = r + dr, nc = c + dc;
                        while (addIfValid(nr, nc)) {
                            nr += dr;
                            nc += dc;
                        }
                    }
                }
                return moves;
            }

            getValidFireTargets(piece) {
                const targets = [];
                const range = piece.def.range;
                const wType = piece.def.weaponType;

                for (let r = 0; r < BOARD_SIZE; r++) {
                    for (let c = 0; c < BOARD_SIZE; c++) {
                        if (r === piece.row && c === piece.col) continue;
                        const dist = Math.max(Math.abs(r - piece.row), Math.abs(c - piece.col));
                        if (dist > range) continue;

                        const line = this.getLineTiles(piece.row, piece.col, r, c);

                        if (wType === 'BOMB' || wType === 'QUEEN_BARRAGE') {
                            // Havadan bomba: Alçak siperi ve taşları aşar, ama YÜKSEK ENGEL varsa geçemez
                            const highBlockerIdx = line.findIndex(t => this.obstacles[t.row][t.col] === 'HIGH');
                            if (highBlockerIdx === -1) {
                                targets.push({ row: r, col: c });
                            }
                        } else {
                            // Doğrudan atışlar (Kurşun, Bumerang, Füze):
                            // İlk taşa veya herhangi bir engele (LOW veya HIGH) kadar ateş edilebilir, arkasına geçilemez
                            const blockerIdx = line.findIndex(t => this.board[t.row][t.col] !== null || this.obstacles[t.row][t.col] !== null);
                            if (blockerIdx === -1 || blockerIdx === line.length - 1) {
                                targets.push({ row: r, col: c });
                            }
                        }
                    }
                }
                return targets;
            }

            getFirstDirectImpact(r0, c0, r1, c1) {
                const line = this.getLineTiles(r0, c0, r1, c1);
                for (const t of line) {
                    const obs = this.obstacles[t.row][t.col];
                    const pc = this.board[t.row][t.col];
                    if (obs !== null || pc !== null) {
                        return {
                            tile: t,
                            hitObstacle: obs,
                            hitPiece: pc,
                            blockedEarly: (t.row !== r1 || t.col !== c1)
                        };
                    }
                }
                return { tile: { row: r1, col: c1 }, hitObstacle: null, hitPiece: null, blockedEarly: false };
            }

            getAerialBombImpact(r0, c0, r1, c1) {
                const line = this.getLineTiles(r0, c0, r1, c1);
                for (const t of line) {
                    if (this.obstacles[t.row][t.col] === 'HIGH') {
                        return { tile: t, blockedByHigh: true };
                    }
                }
                return { tile: { row: r1, col: c1 }, blockedByHigh: false };
            }

            getLineTiles(r0, c0, r1, c1) {
                const tiles = [];
                const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
                if (steps === 0) return tiles;
                for (let i = 1; i <= steps; i++) {
                    const t = i / steps;
                    const r = Math.round(r0 + (r1 - r0) * t);
                    const c = Math.round(c0 + (c1 - c0) * t);
                    if (!tiles.some(item => item.row === r && item.col === c)) {
                        tiles.push({ row: r, col: c });
                    }
                }
                return tiles;
            }

            handleTileClick(row, col) {
                if (this.turn !== 'white' || this.isAnimating || this.gameOver) return;

                // 1. ASKER SATIN ALMA & YERLEŞTİRME MODU
                if (this.mode === 'DEPLOY' && this.buyingType) {
                    if (this.isDeployZone('white', row) && !this.board[row][col] && !this.obstacles[row][col]) {
                        this.deployPurchasedUnit('white', this.buyingType, row, col);
                    } else {
                        this.setStatusMsg('⚠️ Sadece en alttaki 4 sıradaki boş karelere asker yerleştirebilirsin!');
                    }
                    return;
                }

                const clickedPiece = this.board[row][col];

                // 2. ATEŞ MODU
                if (this.mode === 'FIRE' && this.selectedPiece && this.selectedPiece.color === 'white') {
                    const isValidTarget = this.validFireTargets.some(t => t.row === row && t.col === col);
                    if (isValidTarget) {
                        this.executeWeaponFire(this.selectedPiece, row, col);
                        return;
                    }
                }

                // 3. HAREKET MODU
                if (this.mode === 'MOVE' && this.selectedPiece && this.selectedPiece.color === 'white' && !this.hasMovedThisTurn) {
                    const moveObj = this.validMoves.find(m => m.row === row && m.col === col);
                    if (moveObj) {
                        this.executeMove(this.selectedPiece, row, col);
                        return;
                    }
                }

                // 4. TAŞ SEÇİMİ
                if (clickedPiece) {
                    if (clickedPiece.color === 'white') {
                        if (this.hasMovedThisTurn && this.activeUnitThisTurn && clickedPiece.id !== this.activeUnitThisTurn.id) {
                            this.setStatusMsg('⚠️ Bu tur başka taş oynattın! O taşla ateş et veya turu bitir.');
                            return;
                        }
                        this.buyingType = null;
                        this.selectedPiece = clickedPiece;
                        this.mode = this.hasMovedThisTurn ? 'FIRE' : 'MOVE';
                        this.validMoves = this.hasMovedThisTurn ? [] : this.getValidMoves(clickedPiece);
                        this.validFireTargets = this.getValidFireTargets(clickedPiece);
                        this.setStatusMsg(`✅ ${clickedPiece.def.name} seçildi (${clickedPiece.def.weaponName}).`);
                        this.updateUI();
                    } else if (!this.hasMovedThisTurn) {
                        this.buyingType = null;
                        this.selectedPiece = clickedPiece;
                        this.validMoves = [];
                        this.validFireTargets = [];
                        this.setStatusMsg(`👁️ Düşman ${clickedPiece.def.name} (${clickedPiece.hp} HP).`);
                        this.updateUI();
                    }
                } else if (this.obstacles[row][col]) {
                    const obsType = this.obstacles[row][col];
                    this.setStatusMsg(obsType === 'LOW'
                        ? '🧱 Alçak Siper: Kurşunları durdurur, bombalar üzerinden aşar.'
                        : '🏔️ Yüksek Engel: Hem kurşunları hem bombaları durdurur!');
                }
            }

            deployPurchasedUnit(color, typeKey, row, col) {
                const def = PIECE_TYPES[typeKey];
                if (this.gold[color] < def.cost) return;

                this.gold[color] -= def.cost;
                const newPiece = this.createPiece(typeKey, color, row, col);
                this.board[row][col] = newPiece;

                sfx.playCoin();
                this.spawnExplosion(col * this.tileSize + this.tileSize / 2, row * this.tileSize + this.tileSize / 2, '#10b981', 16);
                this.addFloatingText(row, col, `-${def.cost}💰`, '#fbbf24');

                const teamName = color === 'white' ? 'Beyaz' : 'Siyah';
                this.setStatusMsg(`🛡️ ${teamName} ordusuna yeni ${def.name} katıldı!`);

                if (color === 'white') {
                    this.buyingType = null;
                    this.mode = 'MOVE';
                    this.endTurn();
                }
            }

            awardKillGold(killerColor, victimPiece) {
                if (!killerColor || !victimPiece) return;
                const reward = victimPiece.def.reward;
                this.gold[killerColor] += reward;
                sfx.playCoin();
                this.addFloatingText(victimPiece.row, victimPiece.col, `+${reward}💰`, '#fde047');
            }

            executeMove(piece, toRow, toCol) {
                const targetPiece = this.board[toRow][toCol];
                this.board[piece.row][piece.col] = null;
                piece.row = toRow;
                piece.col = toCol;

                if (piece.type === 'PAWN' && (toRow === 0 || toRow === BOARD_SIZE - 1)) {
                    piece.type = 'QUEEN';
                    piece.def = PIECE_TYPES.QUEEN;
                    piece.maxHp = PIECE_TYPES.QUEEN.maxHp;
                    piece.hp = PIECE_TYPES.QUEEN.maxHp;
                    this.setStatusMsg(`👑 Piyon terfi ederek VEZİR oldu!`);
                }

                this.board[toRow][toCol] = piece;
                sfx.playMove();

                const teamName = piece.color === 'white' ? 'Beyaz' : 'Siyah';
                if (targetPiece) {
                    sfx.playHit();
                    this.spawnExplosion(toCol * this.tileSize + this.tileSize / 2, toRow * this.tileSize + this.tileSize / 2, '#f59e0b', 18);
                    this.awardKillGold(piece.color, targetPiece);
                    this.setStatusMsg(`⚔️ ${teamName} ${piece.def.name}, ${targetPiece.def.name} taşını ezdi (+${targetPiece.def.reward}💰)!`);
                    if (targetPiece.type === 'KING') {
                        this.checkWinCondition();
                        return;
                    }
                } else {
                    this.setStatusMsg(`👣 ${teamName} ${piece.def.name} ilerledi. Ateş açabilir veya turu bitirebilirsin.`);
                }

                if (piece.color === 'white') {
                    this.hasMovedThisTurn = true;
                    this.activeUnitThisTurn = piece;
                    this.mode = 'FIRE';
                    this.validMoves = [];
                    this.validFireTargets = this.getValidFireTargets(piece);
                    this.updateUI();
                }
            }

            async executeWeaponFire(attacker, targetRow, targetCol) {
                this.isAnimating = true;
                this.validMoves = [];
                this.validFireTargets = [];
                this.updateUI();

                const weaponType = attacker.def.weaponType;
                const teamLabel = attacker.color === 'white' ? 'Beyaz' : 'Siyah';
                this.setStatusMsg(`🔥 ${teamLabel} ${attacker.def.name}: ${attacker.def.weaponName} ateşledi!`);

                if (weaponType === 'BULLET') {
                    const impact = this.getFirstDirectImpact(attacker.row, attacker.col, targetRow, targetCol);
                    sfx.playBullet();
                    await this.animateProjectile(attacker.row, attacker.col, impact.tile.row, impact.tile.col, 'BULLET', 220);
                    if (impact.hitObstacle) {
                        this.spawnShieldSpark(impact.tile.row, impact.tile.col, impact.hitObstacle);
                    } else {
                        this.applyDamageToTile(impact.tile.row, impact.tile.col, attacker.def.damage, attacker.color, true);
                    }

                } else if (weaponType === 'BOOMERANG') {
                    const impact = this.getFirstDirectImpact(attacker.row, attacker.col, targetRow, targetCol);
                    const endR = impact.tile.row;
                    const endC = impact.tile.col;
                    const pathTiles = this.getLineTiles(attacker.row, attacker.col, endR, endC);

                    sfx.playBoomerang();
                    await this.animateProjectile(attacker.row, attacker.col, endR, endC, 'BOOMERANG', 300);
                    for (const t of pathTiles) {
                        if (this.obstacles[t.row][t.col]) {
                            this.spawnShieldSpark(t.row, t.col, this.obstacles[t.row][t.col]);
                        } else {
                            this.applyDamageToTile(t.row, t.col, attacker.def.damage, attacker.color, true);
                        }
                    }

                    sfx.playBoomerang();
                    await this.animateProjectile(endR, endC, attacker.row, attacker.col, 'BOOMERANG', 300);
                    const returnTiles = [...pathTiles].reverse();
                    for (const t of returnTiles) {
                        if (t.row === attacker.row && t.col === attacker.col) continue;
                        if (!this.obstacles[t.row][t.col]) {
                            this.applyDamageToTile(t.row, t.col, attacker.def.damage, attacker.color, true);
                        }
                    }

                } else if (weaponType === 'BOMB') {
                    const bombImpact = this.getAerialBombImpact(attacker.row, attacker.col, targetRow, targetCol);
                    sfx.playRocket();
                    await this.animateProjectile(attacker.row, attacker.col, bombImpact.tile.row, bombImpact.tile.col, 'BOMB', 380);
                    sfx.playExplosion();
                    if (bombImpact.blockedByHigh) {
                        this.spawnShieldSpark(bombImpact.tile.row, bombImpact.tile.col, 'HIGH');
                    }
                    this.triggerAreaExplosion(bombImpact.tile.row, bombImpact.tile.col, attacker.def.damage, attacker.color);

                } else if (weaponType === 'MISSILE') {
                    const impact = this.getFirstDirectImpact(attacker.row, attacker.col, targetRow, targetCol);
                    sfx.playRocket();
                    await this.animateProjectile(attacker.row, attacker.col, impact.tile.row, impact.tile.col, 'MISSILE', 290);
                    sfx.playExplosion();
                    if (impact.hitObstacle) {
                        this.spawnShieldSpark(impact.tile.row, impact.tile.col, impact.hitObstacle);
                    } else {
                        this.spawnExplosion(
                            impact.tile.col * this.tileSize + this.tileSize / 2,
                            impact.tile.row * this.tileSize + this.tileSize / 2,
                            '#f97316',
                            18
                        );
                        this.applyDamageToTile(impact.tile.row, impact.tile.col, attacker.def.damage, attacker.color, true);
                    }

                } else if (weaponType === 'QUEEN_BARRAGE') {
                    const mImpact = this.getFirstDirectImpact(attacker.row, attacker.col, targetRow, targetCol);
                    for (let i = 0; i < 3; i++) {
                        sfx.playRocket();
                        const jitterR = mImpact.tile.row + (Math.random() - 0.5) * 0.2;
                        const jitterC = mImpact.tile.col + (Math.random() - 0.5) * 0.2;
                        await this.animateProjectile(attacker.row, attacker.col, jitterR, jitterC, 'MISSILE', 175);
                        sfx.playHit();
                        if (mImpact.hitObstacle) {
                            this.spawnShieldSpark(mImpact.tile.row, mImpact.tile.col, mImpact.hitObstacle);
                        } else {
                            this.spawnExplosion(
                                mImpact.tile.col * this.tileSize + this.tileSize / 2,
                                mImpact.tile.row * this.tileSize + this.tileSize / 2,
                                '#fb7185',
                                10
                            );
                            this.applyDamageToTile(mImpact.tile.row, mImpact.tile.col, 20, attacker.color, true);
                        }
                        await this.sleep(50);
                    }

                    const bombImpact = this.getAerialBombImpact(attacker.row, attacker.col, targetRow, targetCol);
                    sfx.playRocket();
                    await this.animateProjectile(attacker.row, attacker.col, bombImpact.tile.row, bombImpact.tile.col, 'BOMB', 330);
                    sfx.playExplosion();
                    if (bombImpact.blockedByHigh) {
                        this.spawnShieldSpark(bombImpact.tile.row, bombImpact.tile.col, 'HIGH');
                    }
                    this.triggerAreaExplosion(bombImpact.tile.row, bombImpact.tile.col, 15, attacker.color);
                }

                await this.sleep(200);
                this.isAnimating = false;

                if (this.checkWinCondition()) return;
                if (attacker.color === 'white') this.endTurn();
            }

            spawnShieldSpark(row, col, obsType) {
                sfx.playHit();
                const cx = col * this.tileSize + this.tileSize / 2;
                const cy = row * this.tileSize + this.tileSize / 2;
                this.spawnExplosion(cx, cy, obsType === 'HIGH' ? '#f43f5e' : '#fb923c', 14);
                this.addFloatingText(row, col, obsType === 'HIGH' ? 'YÜKSEK DUVAR!' : 'SİPER TUTTU!', '#fde047');
                this.setStatusMsg(obsType === 'HIGH'
                    ? '⛔ Atış Yüksek Engele çarptı!'
                    : '🛡️ Doğrudan atış Alçak Siper tarafından durduruldu!');
            }

            triggerAreaExplosion(centerRow, centerCol, damage, attackerColor) {
                this.shakeTimer = 10;
                const cx = centerCol * this.tileSize + this.tileSize / 2;
                const cy = centerRow * this.tileSize + this.tileSize / 2;
                this.spawnExplosion(cx, cy, '#ef4444', 32);
                this.explosions.push({ x: cx, y: cy, radius: 6, maxRadius: this.tileSize * 1.75, alpha: 1 });

                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const r = centerRow + dr;
                        const c = centerCol + dc;
                        if (this.isInside(r, c) && !this.obstacles[r][c]) {
                            this.applyDamageToTile(r, c, damage, attackerColor, true);
                        }
                    }
                }
            }

            applyDamageToTile(row, col, amount, attackerColor, friendlyFireAllowed) {
                const target = this.board[row][col];
                if (!target) return;
                if (!friendlyFireAllowed && attackerColor && target.color === attackerColor) return;

                target.hp -= amount;
                sfx.playHit();
                this.addFloatingText(row, col, `-${amount}`, '#ef4444');
                this.spawnExplosion(
                    col * this.tileSize + this.tileSize / 2,
                    row * this.tileSize + this.tileSize / 2,
                    '#f87171',
                    8
                );

                const victimTeam = target.color === 'white' ? 'Beyaz' : 'Siyah';
                if (target.hp <= 0) {
                    this.board[row][col] = null;
                    this.spawnExplosion(
                        col * this.tileSize + this.tileSize / 2,
                        row * this.tileSize + this.tileSize / 2,
                        '#fbbf24',
                        22
                    );
                    if (attackerColor && attackerColor !== target.color) {
                        this.awardKillGold(attackerColor, target);
                        this.setStatusMsg(`💥 ${victimTeam} ${target.def.name} imha edildi (+${target.def.reward}💰)!`);
                    } else {
                        this.addFloatingText(row, col, 'YOK OLDU!', '#fbbf24');
                        this.setStatusMsg(`💥 ${victimTeam} ${target.def.name} dost ateşiyle imha oldu!`);
                    }
                } else {
                    this.setStatusMsg(`🎯 ${victimTeam} ${target.def.name} -${amount} hasar (${target.hp} HP).`);
                }
            }

            animateProjectile(r0, c0, r1, c1, type, durationMs) {
                return new Promise((resolve) => {
                    const startX = c0 * this.tileSize + this.tileSize / 2;
                    const startY = r0 * this.tileSize + this.tileSize / 2;
                    const endX = c1 * this.tileSize + this.tileSize / 2;
                    const endY = r1 * this.tileSize + this.tileSize / 2;

                    const proj = {
                        x: startX, y: startY,
                        type,
                        angle: Math.atan2(endY - startY, endX - startX),
                        spin: 0
                    };
                    this.projectiles.push(proj);

                    const startTime = performance.now();
                    const step = (now) => {
                        const t = Math.min(1, (now - startTime) / durationMs);
                        proj.x = startX + (endX - startX) * t;
                        proj.y = startY + (endY - startY) * t;
                        proj.spin += 0.35;

                        if (type === 'BOMB') {
                            proj.y -= Math.sin(t * Math.PI) * (this.tileSize * 1.4);
                        }

                        if (type === 'MISSILE' || type === 'BOMB') {
                            this.particles.push({
                                x: proj.x, y: proj.y,
                                vx: (Math.random() - 0.5) * 1.2,
                                vy: (Math.random() - 0.5) * 1.2,
                                size: type === 'MISSILE' ? 2.8 : 2.2,
                                color: type === 'MISSILE' ? '#fb923c' : '#94a3b8',
                                alpha: 0.9,
                                decay: 0.06
                            });
                        }

                        if (t < 1) {
                            requestAnimationFrame(step);
                        } else {
                            this.projectiles = this.projectiles.filter(p => p !== proj);
                            resolve();
                        }
                    };
                    requestAnimationFrame(step);
                });
            }

            spawnExplosion(x, y, color, count) {
                for (let i = 0; i < count; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = 0.8 + Math.random() * 2.8;
                    this.particles.push({
                        x, y,
                        vx: Math.cos(angle) * speed,
                        vy: Math.sin(angle) * speed,
                        size: 1.8 + Math.random() * 2.8,
                        color,
                        alpha: 1,
                        decay: 0.032 + Math.random() * 0.02
                    });
                }
            }

            addFloatingText(row, col, text, color) {
                this.floatingTexts.push({
                    x: col * this.tileSize + this.tileSize / 2,
                    y: row * this.tileSize + this.tileSize * 0.3,
                    text,
                    color,
                    alpha: 1,
                    vy: -0.65
                });
            }

            sleep(ms) {
                return new Promise(res => setTimeout(res, ms));
            }

            checkWinCondition() {
                let whiteKing = false;
                let blackKing = false;
                for (let r = 0; r < BOARD_SIZE; r++) {
                    for (let c = 0; c < BOARD_SIZE; c++) {
                        const p = this.board[r][c];
                        if (p && p.type === 'KING') {
                            if (p.color === 'white') whiteKing = true;
                            if (p.color === 'black') blackKing = true;
                        }
                    }
                }

                if (!blackKing || !whiteKing) {
                    this.gameOver = true;
                    const playerWon = whiteKing && !blackKing;
                    const overlay = document.getElementById('gameOverOverlay');
                    document.getElementById('gameOverIcon').textContent = playerWon ? '🏆' : '💀';
                    document.getElementById('gameOverTitle').textContent = playerWon ? 'ZAFER!' : 'YENİLGİ!';
                    document.getElementById('gameOverTitle').className = `text-2xl font-black mb-1 ${playerWon ? 'text-amber-400' : 'text-red-500'}`;
                    document.getElementById('gameOverDesc').textContent = playerWon
                        ? 'Düşman Şah imha edildi!'
                        : 'Şahın düştü! Yapay zeka savaşı kazandı.';
                    overlay.classList.remove('hidden');
                    return true;
                }
                return false;
            }

            endTurn() {
                if (this.gameOver) return;
                this.selectedPiece = null;
                this.buyingType = null;
                this.hasMovedThisTurn = false;
                this.activeUnitThisTurn = null;
                this.validMoves = [];
                this.validFireTargets = [];
                this.mode = 'MOVE';

                if (this.turn === 'white') {
                    this.turn = 'black';
                    this.updateUI();
                    setTimeout(() => this.playAITurn(), 420);
                } else {
                    this.turn = 'white';
                    this.turnNumber++;
                    this.updateUI();
                }
            }

            // ==========================================
            // 4. YAPAY ZEKA (AI - SİYAH ORDU & EKONOMİ)
            // ==========================================
            async playAITurn() {
                if (this.gameOver || this.turn !== 'black') return;

                const aiPieces = [];
                for (let r = 0; r < BOARD_SIZE; r++) {
                    for (let c = 0; c < BOARD_SIZE; c++) {
                        if (this.board[r][c] && this.board[r][c].color === 'black') {
                            aiPieces.push(this.board[r][c]);
                        }
                    }
                }

                // Yapay Zeka İkmal Satın Alma Kararı
                if (this.gold.black >= 60 && (aiPieces.length < 14 || this.gold.black >= 150) && Math.random() < 0.35) {
                    const buyOptions = ['QUEEN', 'ROOK', 'BISHOP', 'KNIGHT', 'PAWN'].filter(k => this.gold.black >= PIECE_TYPES[k].cost);
                    if (buyOptions.length > 0) {
                        const chosenType = buyOptions[0];
                        const emptyDeployTiles = [];
                        for (let r = 0; r <= 3; r++) {
                            for (let c = 0; c < BOARD_SIZE; c++) {
                                if (!this.board[r][c] && !this.obstacles[r][c]) {
                                    emptyDeployTiles.push({ row: r, col: c });
                                }
                            }
                        }
                        if (emptyDeployTiles.length > 0) {
                            emptyDeployTiles.sort((a, b) => b.row - a.row);
                            const spot = emptyDeployTiles[Math.floor(Math.random() * Math.min(8, emptyDeployTiles.length))];
                            this.deployPurchasedUnit('black', chosenType, spot.row, spot.col);
                            await this.sleep(320);
                            if (!this.gameOver) this.endTurn();
                            return;
                        }
                    }
                }

                if (aiPieces.length === 0) return;

                const pieceValue = { PAWN: 10, KNIGHT: 30, BISHOP: 32, ROOK: 50, QUEEN: 90, KING: 1000 };
                let bestPlan = null;
                let bestScore = -9999;

                for (const piece of aiPieces) {
                    const possiblePositions = [{ row: piece.row, col: piece.col, isStay: true }];
                    const moves = this.getValidMoves(piece);
                    for (const m of moves) {
                        possiblePositions.push({ row: m.row, col: m.col, isStay: false, isCapture: m.isCapture });
                    }

                    for (const pos of possiblePositions) {
                        let moveScore = 0;
                        if (!pos.isStay && pos.isCapture) {
                            const victim = this.board[pos.row][pos.col];
                            if (victim) moveScore += pieceValue[victim.type] * 2.5;
                        }
                        if (!pos.isStay) {
                            moveScore += (pos.row - piece.row) * 1.3;
                            moveScore += (7.5 - Math.abs(7.5 - pos.col)) * 0.25;
                        }

                        const tempPiece = { ...piece, row: pos.row, col: pos.col };
                        const fireTargets = this.getValidFireTargets(tempPiece);

                        let bestFireForPos = null;
                        let bestFireScore = 0;

                        for (const ft of fireTargets) {
                            const fScore = this.evaluateAIFire(tempPiece, ft.row, ft.col, pieceValue);
                            if (fScore > bestFireScore) {
                                bestFireScore = fScore;
                                bestFireForPos = ft;
                            }
                        }

                        const totalScore = moveScore + bestFireScore + (Math.random() * 2.2);
                        if (totalScore > bestScore) {
                            bestScore = totalScore;
                            bestPlan = {
                                piece,
                                moveTo: pos.isStay ? null : { row: pos.row, col: pos.col },
                                fireAt: bestFireForPos
                            };
                        }
                    }
                }

                if (bestPlan) {
                    if (bestPlan.moveTo) {
                        this.executeMove(bestPlan.piece, bestPlan.moveTo.row, bestPlan.moveTo.col);
                        if (this.gameOver) return;
                        await this.sleep(280);
                    }
                    if (bestPlan.fireAt && this.board[bestPlan.piece.row][bestPlan.piece.col] === bestPlan.piece) {
                        await this.executeWeaponFire(bestPlan.piece, bestPlan.fireAt.row, bestPlan.fireAt.col);
                        if (this.gameOver) return;
                    }
                }

                if (!this.gameOver) this.endTurn();
            }

            evaluateAIFire(attacker, targetRow, targetCol, pieceValue) {
                const wType = attacker.def.weaponType;
                let score = 0;

                const scoreHit = (r, c, dmg, allowFriendly) => {
                    const t = this.board[r][c];
                    if (!t) return 0;
                    if (t.color === 'white') {
                        let s = dmg * 1.25;
                        if (t.hp <= dmg) s += pieceValue[t.type] * 2.3;
                        if (t.type === 'KING') s += 55;
                        return s;
                    } else if (allowFriendly && t.id !== attacker.id) {
                        return -(dmg * 2.2 + (t.hp <= dmg ? pieceValue[t.type] * 2.5 : 0));
                    }
                    return 0;
                };

                if (wType === 'BULLET') {
                    const impact = this.getFirstDirectImpact(attacker.row, attacker.col, targetRow, targetCol);
                    if (!impact.hitObstacle) {
                        score += scoreHit(impact.tile.row, impact.tile.col, attacker.def.damage, true);
                    }
                } else if (wType === 'BOOMERANG') {
                    const impact = this.getFirstDirectImpact(attacker.row, attacker.col, targetRow, targetCol);
                    const line = this.getLineTiles(attacker.row, attacker.col, impact.tile.row, impact.tile.col);
                    for (const tile of line) {
                        if (!this.obstacles[tile.row][tile.col]) {
                            score += scoreHit(tile.row, tile.col, attacker.def.damage * 2, true);
                        }
                    }
                } else if (wType === 'BOMB') {
                    const bImpact = this.getAerialBombImpact(attacker.row, attacker.col, targetRow, targetCol);
                    for (let dr = -1; dr <= 1; dr++) {
                        for (let dc = -1; dc <= 1; dc++) {
                            const r = bImpact.tile.row + dr, c = bImpact.tile.col + dc;
                            if (this.isInside(r, c) && !this.obstacles[r][c]) {
                                score += scoreHit(r, c, attacker.def.damage, true);
                            }
                        }
                    }
                } else if (wType === 'MISSILE') {
                    const impact = this.getFirstDirectImpact(attacker.row, attacker.col, targetRow, targetCol);
                    if (!impact.hitObstacle) {
                        score += scoreHit(impact.tile.row, impact.tile.col, attacker.def.damage, true);
                    }
                } else if (wType === 'QUEEN_BARRAGE') {
                    const mImpact = this.getFirstDirectImpact(attacker.row, attacker.col, targetRow, targetCol);
                    if (!mImpact.hitObstacle) {
                        score += scoreHit(mImpact.tile.row, mImpact.tile.col, 60, true);
                    }
                    const bImpact = this.getAerialBombImpact(attacker.row, attacker.col, targetRow, targetCol);
                    for (let dr = -1; dr <= 1; dr++) {
                        for (let dc = -1; dc <= 1; dc++) {
                            const r = bImpact.tile.row + dr, c = bImpact.tile.col + dc;
                            if (this.isInside(r, c) && !this.obstacles[r][c]) {
                                score += scoreHit(r, c, 15, true);
                            }
                        }
                    }
                }
                return score;
            }

            // ==========================================
            // 5. CANVAS ÇİZİM MOTORU (16x16 + BELİRGİN ENGELLER)
            // ==========================================
            loop() {
                this.updateEffects();
                this.render();
                requestAnimationFrame(() => this.loop());
            }

            updateEffects() {
                if (this.shakeTimer > 0) this.shakeTimer--;

                for (let i = this.particles.length - 1; i >= 0; i--) {
                    const p = this.particles[i];
                    p.x += p.vx;
                    p.y += p.vy;
                    p.alpha -= p.decay;
                    if (p.alpha <= 0) this.particles.splice(i, 1);
                }

                for (let i = this.explosions.length - 1; i >= 0; i--) {
                    const ex = this.explosions[i];
                    ex.radius += (ex.maxRadius - ex.radius) * 0.18;
                    ex.alpha -= 0.045;
                    if (ex.alpha <= 0) this.explosions.splice(i, 1);
                }

                for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
                    const ft = this.floatingTexts[i];
                    ft.y += ft.vy;
                    ft.alpha -= 0.022;
                    if (ft.alpha <= 0) this.floatingTexts.splice(i, 1);
                }
            }

            render() {
                const ctx = this.ctx;
                const ts = this.tileSize;
                const size = ts * BOARD_SIZE;

                ctx.save();
                if (this.shakeTimer > 0) {
                    ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
                }

                ctx.clearRect(0, 0, size, size);

                // 1. 16x16 Satranç Kareleri ve İkmal Bölgesi Sınır Çizgisi
                for (let r = 0; r < BOARD_SIZE; r++) {
                    for (let c = 0; c < BOARD_SIZE; c++) {
                        const isLight = (r + c) % 2 === 0;
                        ctx.fillStyle = isLight ? '#233044' : '#101726';
                        ctx.fillRect(c * ts, r * ts, ts, ts);

                        if (r >= 12) {
                            ctx.fillStyle = 'rgba(16, 185, 129, 0.045)';
                            ctx.fillRect(c * ts, r * ts, ts, ts);
                        } else if (r <= 3) {
                            ctx.fillStyle = 'rgba(244, 63, 94, 0.045)';
                            ctx.fillRect(c * ts, r * ts, ts, ts);
                        }

                        if (this.selectedPiece && this.selectedPiece.row === r && this.selectedPiece.col === c) {
                            ctx.fillStyle = 'rgba(245, 158, 11, 0.42)';
                            ctx.fillRect(c * ts, r * ts, ts, ts);
                            ctx.strokeStyle = '#fbbf24';
                            ctx.lineWidth = 1.5;
                            ctx.strokeRect(c * ts + 1, r * ts + 1, ts - 2, ts - 2);
                        }
                    }
                }

                // İlk 4 sıra sınır çizgisi (Satır 12 üst kenarı)
                ctx.save();
                ctx.strokeStyle = 'rgba(16, 185, 129, 0.42)';
                ctx.setLineDash([4, 4]);
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(0, 12 * ts);
                ctx.lineTo(size, 12 * ts);
                ctx.stroke();
                ctx.restore();

                // 2. ASKER YERLEŞTİRME MODU VURGUSU
                if (this.mode === 'DEPLOY' && this.buyingType) {
                    for (let r = 12; r <= 15; r++) {
                        for (let c = 0; c < BOARD_SIZE; c++) {
                            if (!this.board[r][c] && !this.obstacles[r][c]) {
                                ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
                                ctx.fillRect(c * ts, r * ts, ts, ts);
                                ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
                                ctx.lineWidth = 1;
                                ctx.strokeRect(c * ts + 1, r * ts + 1, ts - 2, ts - 2);
                            }
                        }
                    }
                }

                // 3. HARİTA ENGELLERİ (Çok Belirgin Alçak Siper & Yüksek Engel)
                for (let r = 0; r < BOARD_SIZE; r++) {
                    for (let c = 0; c < BOARD_SIZE; c++) {
                        const obs = this.obstacles[r][c];
                        if (obs) this.renderObstacle(obs, c * ts, r * ts, ts);
                    }
                }

                // 4. Hareket Alanı Vurgusu
                if (this.mode === 'MOVE' && this.selectedPiece && this.selectedPiece.color === 'white' && !this.hasMovedThisTurn) {
                    for (const m of this.validMoves) {
                        const x = m.col * ts;
                        const y = m.row * ts;
                        if (m.isCapture) {
                            ctx.fillStyle = 'rgba(239, 68, 68, 0.38)';
                            ctx.fillRect(x, y, ts, ts);
                            ctx.strokeStyle = '#f87171';
                            ctx.lineWidth = 1.5;
                            ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2);
                        } else {
                            ctx.fillStyle = 'rgba(59, 130, 246, 0.26)';
                            ctx.fillRect(x, y, ts, ts);
                            ctx.beginPath();
                            ctx.arc(x + ts / 2, y + ts / 2, ts * 0.16, 0, Math.PI * 2);
                            ctx.fillStyle = 'rgba(96, 165, 250, 0.95)';
                            ctx.fill();
                        }
                    }
                }

                // 5. Ateş Menzili Vurgusu
                if (this.mode === 'FIRE' && this.selectedPiece && this.selectedPiece.color === 'white') {
                    for (const ft of this.validFireTargets) {
                        const x = ft.col * ts;
                        const y = ft.row * ts;
                        ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
                        ctx.fillRect(x, y, ts, ts);
                        ctx.strokeStyle = 'rgba(248, 113, 113, 0.45)';
                        ctx.lineWidth = 0.8;
                        ctx.strokeRect(x + 0.5, y + 0.5, ts - 1, ts - 1);
                    }

                    if (this.hoverTile && this.validFireTargets.some(t => t.row === this.hoverTile.row && t.col === this.hoverTile.col)) {
                        this.renderFirePreview(this.selectedPiece, this.hoverTile.row, this.hoverTile.col);
                    }
                }

                // 6. Taşlar ve HP Çubukları
                for (let r = 0; r < BOARD_SIZE; r++) {
                    for (let c = 0; c < BOARD_SIZE; c++) {
                        const piece = this.board[r][c];
                        if (piece) this.renderPiece(piece, c * ts, r * ts, ts);
                    }
                }

                // 7. Mermiler
                for (const proj of this.projectiles) {
                    this.renderProjectile(proj);
                }

                // 8. Patlamalar ve Parçacıklar
                for (const ex of this.explosions) {
                    ctx.save();
                    ctx.beginPath();
                    ctx.arc(ex.x, ex.y, ex.radius, 0, Math.PI * 2);
                    ctx.strokeStyle = `rgba(251, 146, 60, ${ex.alpha})`;
                    ctx.lineWidth = 3;
                    ctx.stroke();
                    ctx.fillStyle = `rgba(239, 68, 68, ${ex.alpha * 0.25})`;
                    ctx.fill();
                    ctx.restore();
                }

                for (const p of this.particles) {
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, p.alpha);
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }

                // 9. Hasar ve Altın Yazıları
                for (const ft of this.floatingTexts) {
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, ft.alpha);
                    ctx.font = `900 ${Math.max(10, ts * 0.36)}px Inter, sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.fillStyle = '#000';
                    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
                    ctx.fillStyle = ft.color;
                    ctx.fillText(ft.text, ft.x, ft.y);
                    ctx.restore();
                }

                ctx.restore();
            }

            renderObstacle(type, x, y, ts) {
                const ctx = this.ctx;
                ctx.save();

                if (type === 'LOW') {
                    // KÜÇÜK / ALÇAK SİPER: Parlak turuncu-amber siper barikatı (bombalar üstünden aşar)
                    const pad = ts * 0.1;
                    const w = ts - pad * 2;
                    const topY = y + ts * 0.42;
                    const barH = ts * 0.46;

                    ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
                    ctx.fillRect(x + 1, y + 1, ts - 2, ts - 2);

                    ctx.fillStyle = '#d97706';
                    ctx.strokeStyle = '#fde047';
                    ctx.lineWidth = 1.6;
                    ctx.beginPath();
                    ctx.roundRect(x + pad, topY, w, barH, 3);
                    ctx.fill();
                    ctx.stroke();

                    // Üstten gelen bombanın aşabileceğini gösteren açık yay işareti
                    ctx.strokeStyle = '#fef08a';
                    ctx.lineWidth = 1.2;
                    ctx.beginPath();
                    ctx.moveTo(x + pad + 2, topY - 2);
                    ctx.quadraticCurveTo(x + ts / 2, topY - ts * 0.24, x + ts - pad - 2, topY - 2);
                    ctx.stroke();
                } else {
                    // BÜYÜK / YÜKSEK ENGEL: Koyu kırmızı/bordo ağır zırhlı duvar (bomba dahil geçemez)
                    const pad = ts * 0.05;
                    const w = ts - pad * 2;
                    const h = ts - pad * 2;

                    // Derin gölge
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
                    ctx.fillRect(x + pad + 1.5, y + pad + 1.5, w, h);

                    // Ağır duvar gövdesi
                    ctx.fillStyle = '#7f1d1d';
                    ctx.strokeStyle = '#fda4af';
                    ctx.lineWidth = 2;
                    ctx.fillRect(x + pad, y + pad, w, h);
                    ctx.strokeRect(x + pad, y + pad, w, h);

                    // İç zırh çerçevesi ve çarpı / blok işareti
                    const inPad = pad + ts * 0.14;
                    ctx.fillStyle = '#450a0a';
                    ctx.fillRect(x + inPad, y + inPad, ts - inPad * 2, ts - inPad * 2);

                    ctx.strokeStyle = '#fb7185';
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    ctx.moveTo(x + inPad + 1, y + inPad + 1);
                    ctx.lineTo(x + ts - inPad - 1, y + ts - inPad - 1);
                    ctx.moveTo(x + ts - inPad - 1, y + inPad + 1);
                    ctx.lineTo(x + inPad + 1, y + ts - inPad - 1);
                    ctx.stroke();
                }

                ctx.restore();
            }

            renderFirePreview(attacker, targetRow, targetCol) {
                const ctx = this.ctx;
                const ts = this.tileSize;
                const wType = attacker.def.weaponType;

                const sx = attacker.col * ts + ts / 2;
                const sy = attacker.row * ts + ts / 2;
                const tx = targetCol * ts + ts / 2;
                const ty = targetRow * ts + ts / 2;

                ctx.save();
                ctx.beginPath();
                ctx.setLineDash([3, 3]);
                ctx.moveTo(sx, sy);
                ctx.lineTo(tx, ty);
                ctx.strokeStyle = '#fbbf24';
                ctx.lineWidth = 1.5;
                ctx.stroke();
                ctx.restore();

                if (wType === 'BOMB' || wType === 'QUEEN_BARRAGE') {
                    for (let dr = -1; dr <= 1; dr++) {
                        for (let dc = -1; dc <= 1; dc++) {
                            const r = targetRow + dr, c = targetCol + dc;
                            if (this.isInside(r, c)) {
                                ctx.fillStyle = 'rgba(245, 158, 11, 0.38)';
                                ctx.fillRect(c * ts, r * ts, ts, ts);
                            }
                        }
                    }
                } else if (wType === 'BOOMERANG') {
                    const line = this.getLineTiles(attacker.row, attacker.col, targetRow, targetCol);
                    for (const t of line) {
                        ctx.fillStyle = 'rgba(56, 189, 248, 0.38)';
                        ctx.fillRect(t.col * ts, t.row * ts, ts, ts);
                    }
                } else {
                    ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
                    ctx.fillRect(targetCol * ts, targetRow * ts, ts, ts);
                }
            }

            renderPiece(piece, x, y, ts) {
                const ctx = this.ctx;
                const cx = x + ts / 2;
                const cy = y + ts * 0.43;

                ctx.beginPath();
                ctx.arc(cx, cy + ts * 0.03, ts * 0.38, 0, Math.PI * 2);
                ctx.fillStyle = piece.color === 'white'
                    ? 'rgba(255, 255, 255, 0.22)'
                    : 'rgba(244, 63, 94, 0.26)';
                ctx.fill();

                ctx.font = `${Math.floor(ts * 0.64)}px "Segoe UI Symbol", "Apple Color Emoji", sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';

                const char = piece.color === 'white' ? piece.def.whiteChar : piece.def.blackChar;
                ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
                ctx.fillText(char, cx + 1, cy + 1);

                ctx.fillStyle = piece.color === 'white' ? '#ffffff' : '#fb7185';
                ctx.fillText(char, cx, cy);

                const barW = ts * 0.78;
                const barH = Math.max(2.5, ts * 0.1);
                const barX = x + (ts - barW) / 2;
                const barY = y + ts - barH - 2;

                ctx.fillStyle = 'rgba(2, 6, 23, 0.95)';
                ctx.fillRect(barX - 0.5, barY - 0.5, barW + 1, barH + 1);

                const hpRatio = Math.max(0, piece.hp / piece.maxHp);
                ctx.fillStyle = hpRatio > 0.5 ? '#10b981' : hpRatio > 0.25 ? '#f59e0b' : '#ef4444';
                ctx.fillRect(barX, barY, barW * hpRatio, barH);
            }

            renderProjectile(proj) {
                const ctx = this.ctx;
                ctx.save();
                ctx.translate(proj.x, proj.y);

                if (proj.type === 'BULLET') {
                    ctx.rotate(proj.angle);
                    ctx.fillStyle = '#fef08a';
                    ctx.fillRect(-7, -1.5, 14, 3);
                } else if (proj.type === 'BOOMERANG') {
                    ctx.rotate(proj.spin);
                    ctx.strokeStyle = '#38bdf8';
                    ctx.lineWidth = 2.8;
                    ctx.beginPath();
                    ctx.arc(0, 0, 7, -Math.PI * 0.4, Math.PI * 0.4);
                    ctx.stroke();
                } else if (proj.type === 'BOMB') {
                    ctx.fillStyle = '#1e293b';
                    ctx.beginPath();
                    ctx.arc(0, 0, 6, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = '#ef4444';
                    ctx.lineWidth = 1.8;
                    ctx.stroke();
                } else if (proj.type === 'MISSILE') {
                    ctx.rotate(proj.angle);
                    ctx.fillStyle = '#f97316';
                    ctx.beginPath();
                    ctx.moveTo(8, 0);
                    ctx.lineTo(-5, -3.5);
                    ctx.lineTo(-3, 0);
                    ctx.lineTo(-5, 3.5);
                    ctx.closePath();
                    ctx.fill();
                }

                ctx.restore();
            }

            updateUI() {
                const banner = document.getElementById('turnBanner');
                const turnText = document.getElementById('turnText');

                document.getElementById('playerGoldText').textContent = this.gold.white;
                document.getElementById('aiGoldText').textContent = this.gold.black;

                if (this.turn === 'white') {
                    banner.className = 'px-2 py-1 rounded-lg font-bold text-[10px] sm:text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 truncate';
                    turnText.textContent = this.mode === 'DEPLOY'
                        ? `YERLEŞTİR (T${this.turnNumber})`
                        : this.hasMovedThisTurn
                            ? `ATEŞ/BİTİR (T${this.turnNumber})`
                            : `SEN (T${this.turnNumber})`;
                } else {
                    banner.className = 'px-2 py-1 rounded-lg font-bold text-[10px] sm:text-xs bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1 truncate';
                    turnText.textContent = `AI (T${this.turnNumber})`;
                }

                const canBuyNow = this.turn === 'white' && !this.isAnimating && !this.gameOver && !this.hasMovedThisTurn;
                document.querySelectorAll('.shop-btn').forEach(btn => {
                    const typeKey = btn.getAttribute('data-buy');
                    const cost = PIECE_TYPES[typeKey].cost;
                    btn.disabled = !canBuyNow || this.gold.white < cost;

                    const isSelectedBuy = (this.mode === 'DEPLOY' && this.buyingType === typeKey);
                    btn.classList.toggle('ring-2', isSelectedBuy);
                    btn.classList.toggle('ring-emerald-400', isSelectedBuy);
                    btn.classList.toggle('bg-emerald-950', isSelectedBuy);
                });

                const noSel = document.getElementById('noSelectionMsg');
                const details = document.getElementById('unitDetails');

                if (!this.selectedPiece) {
                    noSel.classList.remove('hidden');
                    details.classList.add('hidden');
                } else {
                    noSel.classList.add('hidden');
                    details.classList.remove('hidden');

                    const p = this.selectedPiece;
                    document.getElementById('unitIcon').textContent = p.color === 'white' ? p.def.whiteChar : p.def.blackChar;
                    document.getElementById('unitName').textContent = `${p.def.name} (${p.color === 'white' ? 'Sen' : 'AI'})`;
                    document.getElementById('unitHpText').textContent = `${p.hp}/${p.maxHp}`;

                    const pct = Math.max(0, (p.hp / p.maxHp) * 100);
                    const hpBar = document.getElementById('unitHpBar');
                    hpBar.style.width = `${pct}%`;
                    hpBar.className = `h-full transition-all duration-200 ${pct > 50 ? 'bg-emerald-500' : pct > 25 ? 'bg-amber-500' : 'bg-red-500'}`;

                    document.getElementById('weaponStatsLine').textContent = p.def.statsLabel;
                }

                const isPlayerTurn = this.turn === 'white' && !this.isAnimating && !this.gameOver;
                const isOwnPiece = this.selectedPiece && this.selectedPiece.color === 'white';

                const moveBtn = document.getElementById('moveModeBtn');
                const fireBtn = document.getElementById('fireModeBtn');
                const endTopBtn = document.getElementById('endTurnTopBtn');

                moveBtn.disabled = !(isPlayerTurn && isOwnPiece && !this.hasMovedThisTurn);
                fireBtn.disabled = !(isPlayerTurn && isOwnPiece);
                endTopBtn.disabled = !isPlayerTurn;

                moveBtn.classList.toggle('ring-2', this.mode === 'MOVE' && !moveBtn.disabled);
                moveBtn.classList.toggle('ring-white', this.mode === 'MOVE' && !moveBtn.disabled);
                fireBtn.classList.toggle('ring-2', this.mode === 'FIRE' && !fireBtn.disabled);
                fireBtn.classList.toggle('ring-amber-300', this.mode === 'FIRE' && !fireBtn.disabled);
            }

            setStatusMsg(msg) {
                document.getElementById('liveBannerLog').textContent = msg;
            }
        }

        window.onload = () => {
            window.game = new Satranc2Game();
        };
    
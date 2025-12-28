#!/bin/bash

# Configuration
trap 'tput cnorm; clear; exit 0' SIGINT
tput civis # Hide cursor
clear

# Colors
Y="\e[1;33m" # Yellow (Gold)
R="\e[1;31m" # Red
G="\e[1;32m" # Green
B="\e[1;34m" # Blue
M="\e[1;35m" # Magenta (Violet)
C="\e[1;36m" # Cyan
W="\e[1;37m" # White
D="\e[0;90m" # Dark/Gray
X="\e[0m"    # Reset

# Star Lights Cycle
colors=($R $G $B $M $C)
num_colors=${#colors[@]}

# Terminal Size
cols=$(tput cols 2>/dev/null || echo 80)
rows=$(tput lines 2>/dev/null || echo 24)
center_x=$((cols / 2))
center_y=$((rows / 2))

# Star ASCII using simple variable replacement for lights
s1="      ${Y}.${X}"
s2="     ${Y}.:.${X}"
s3="   ${D}'${Y}.:::.$D '${X}"
s4="  ${D}'${X} ${Y}.::::.${X} ${D}'${X}"
s5="${D}-${X}${Y}..${X} ${Y}.::::.${X} ${Y}..${X}${D}-${X}"
s6=" ${D}'${X}  ${Y}'::::'${X}  ${D}'${X}"
s7="    ${Y}':::'${X}"
s8="     ${Y}':'${X}"
s9="      ${D}'${X}"

star_height=9
star_width=16

# Sparkles array (x y color life)
declare -a sparkles

t=0
while true; do
    # 1. Calculate Floating Position (Lissajous figure for smooth random-like float)
    # Using simple integer approximation for sin/cos behavior
    # x = A * sin(at + delta), y = B * sin(bt)
    
    # We'll use a pre-calculated minimal lookup approach or simple math commands
    # To avoid 'bc', let's just use a walking counter and bash arithmetic
    
    # Cycles
    tick=$((t % 628)) # Approx 2*PI * 100
    
    # Simple sine approximation or just bouncing? 
    # Let's use `bc` for smoothness if available, otherwise fallback is tricky.
    # Assuming standard linux env has bc.
    
    offset_x=$(echo "c($tick/40)*10" | bc -l 2>/dev/null || echo 0)
    offset_y=$(echo "s($tick/20)*4" | bc -l 2>/dev/null || echo 0)
    
    # Cast to int
    off_x=${offset_x%.*}
    off_y=${offset_y%.*}
    
    pos_x=$((center_x + off_x - star_width / 2))
    pos_y=$((center_y + off_y - star_height / 2))

    # Clear screen (visually smooth way?) - No, flickering is bad.
    # We'll re-draw over or clear specifically. 'clear' is flicker-prone.
    # Best is to clear, but let's try tput cup for updates.
    # For simplicity and perf in bash loops, `clear` is often too slow/flickering.
    # We will build a buffer or just print a lot of newlines? No.
    # Let's simple `clear` for now, maybe `printf "\e[H\e[J"` is faster.
    printf "\e[H\e[J"

    # Draw Background Stars / Mist
    # (Random faint dots)
    for i in {1..5}; do
        r_x=$((RANDOM % cols))
        r_y=$((RANDOM % rows))
        printf "\e[${r_y};${r_x}H${D}.${X}"
    done

    # Draw Sparkles (drifting out)
    # Add new sparkle
    if (( RANDOM % 5 == 0 )); then
        sparkles+=("$((pos_x + star_width/2)) $((pos_y + star_height/2)) $((RANDOM % num_colors)) 10") # x y color_idx life
    fi
    
    # Update and Draw Sparkles
    new_sparkles=()
    for s in "${sparkles[@]}"; do
        read -r sx sy sc sl <<< "$s"
        
        # Move randomly out - very crude physics
        dx=$(( (RANDOM % 3) - 1 ))
        dy=$(( (RANDOM % 3) - 1 ))
        nsx=$((sx + dx))
        nsy=$((sy + dy))
        nsl=$((sl - 1))
        
        if (( nsl > 0 )); then
             col_code=${colors[$sc]}
             printf "\e[${nsy};${nsx}H${col_code}.${X}"
             new_sparkles+=("$nsx $nsy $sc $nsl")
        fi
    done
    sparkles=("${new_sparkles[@]}")

    # Decorate Star with blinking lights
    # We replace some chars in the lines with colored lights based on time
    light_c=${colors[$(( (t/5) % num_colors ))]}
    
    # Draw Star lines
    tput cup $pos_y $pos_x; printf "$s1\n"
    tput cup $((pos_y+1)) $pos_x; printf "$s2\n"
    tput cup $((pos_y+2)) $pos_x; printf "   ${light_c}*${X}${D}'${Y}.:::.$D '${light_c}*${X}\n" # Tips blinking
    tput cup $((pos_y+3)) $pos_x; printf "$s4\n"
    tput cup $((pos_y+4)) $pos_x; printf "${light_c}*${X}${D}-${X}${Y}..${X} ${Y}.::::.${X} ${Y}..${X}${D}-${X}${light_c}*${X}\n" # Tips blinking
    tput cup $((pos_y+5)) $pos_x; printf "$s6\n"
    tput cup $((pos_y+6)) $pos_x; printf "$s7\n"
    tput cup $((pos_y+7)) $pos_x; printf "$s8\n"
    tput cup $((pos_y+8)) $pos_x; printf "$s9\n"

    # Title
    tput cup $((rows - 2)) $((center_x - 10))
    printf "${Y}Merry Christmas - Antigravity${X}"

    t=$((t + 1))
    sleep 0.05
done

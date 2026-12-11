package users

import (
	"strconv"
	"time"
)

const userTTL = 5 * time.Minute

func userKey(id int64) string {
	return "user:" + strconv.FormatInt(id, 10)
}

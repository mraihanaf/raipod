package users

import (
	"strconv"
	"time"
)

// userTTL bounds staleness if a cache invalidation fails.
const userTTL = 5 * time.Minute

// userKey is the ONLY place cache keys for users are built.
func userKey(id int64) string {
	return "user:" + strconv.FormatInt(id, 10)
}
